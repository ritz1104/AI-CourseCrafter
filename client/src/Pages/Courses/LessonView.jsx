import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon, BookIcon, PlayIcon, CheckIcon, ExternalLinkIcon } from '../../components/UI/Icons';
import { useTheme } from '../../context/ThemeContext';
import { apiService } from '../../services/api';

const LessonView = () => {
  const { darkMode } = useTheme();
  const { courseId, weekIndex, lessonIndex } = useParams();
  const navigate = useNavigate();
  const [lesson, setLesson] = useState(null);
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLessonData = async () => {
      try {
        setLoading(true);
        
        // Fetch both lesson and course data
        const [lessonResponse, courseResponse] = await Promise.all([
          apiService.courses.getLesson(courseId, weekIndex, lessonIndex),
          apiService.courses.getById(courseId)
        ]);
        
        if (lessonResponse.success && courseResponse.success) {
          setLesson(lessonResponse.data);
          setCourse(courseResponse.data);
        } else {
          setError('Lesson not found');
        }
      } catch (err) {
        console.error('Lesson fetch error:', err);
        setError('Failed to load lesson data');
      } finally {
        setLoading(false);
      }
    };

    if (courseId && weekIndex !== undefined && lessonIndex !== undefined) {
      fetchLessonData();
    }
  }, [courseId, weekIndex, lessonIndex]);

  const markLessonComplete = async () => {
    try {
      await apiService.courses.updateProgress(courseId, {
        weekIndex: parseInt(weekIndex),
        lessonIndex: parseInt(lessonIndex),
        studyTime: lesson.lesson.duration
      });
      
      // Refresh lesson data to update completion status
      const response = await apiService.courses.getLesson(courseId, weekIndex, lessonIndex);
      if (response.success) {
        setLesson(response.data);
      }
    } catch (error) {
      console.error('Error marking lesson complete:', error);
    }
  };

  const navigateToNextLesson = () => {
    const currentWeek = course.weeks[parseInt(weekIndex)];
    const nextLessonIndex = parseInt(lessonIndex) + 1;
    
    if (nextLessonIndex < currentWeek.lessons.length) {
      // Next lesson in same week
      navigate(`/courses/${courseId}/weeks/${weekIndex}/lessons/${nextLessonIndex}`);
    } else {
      // Next week's first lesson
      const nextWeekIndex = parseInt(weekIndex) + 1;
      if (nextWeekIndex < course.weeks.length) {
        navigate(`/courses/${courseId}/weeks/${nextWeekIndex}/lessons/0`);
      } else {
        // Course completed, go back to course detail
        navigate(`/courses/${courseId}`);
      }
    }
  };

  const navigateToPreviousLesson = () => {
    const prevLessonIndex = parseInt(lessonIndex) - 1;
    
    if (prevLessonIndex >= 0) {
      // Previous lesson in same week
      navigate(`/courses/${courseId}/weeks/${weekIndex}/lessons/${prevLessonIndex}`);
    } else {
      // Previous week's last lesson
      const prevWeekIndex = parseInt(weekIndex) - 1;
      if (prevWeekIndex >= 0) {
        const prevWeek = course.weeks[prevWeekIndex];
        const lastLessonIndex = prevWeek.lessons.length - 1;
        navigate(`/courses/${courseId}/weeks/${prevWeekIndex}/lessons/${lastLessonIndex}`);
      } else {
        // First lesson, go back to course detail
        navigate(`/courses/${courseId}`);
      }
    }
  };

  if (loading) {
    return (
      <div className="p-12 max-w-4xl mx-auto">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-black/20 border-t-black dark:border-white/20 dark:border-t-white rounded-full animate-spin mx-auto mb-4"></div>
            <p className={`${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>Loading lesson...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-12 max-w-4xl mx-auto">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${darkMode ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-600'}`}>
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.996-.833-2.598 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Lesson Not Found</h3>
            <p className={`${darkMode ? 'text-zinc-400' : 'text-black/60'} mb-4`}>{error}</p>
            <button 
              onClick={() => navigate(`/courses/${courseId}`)} 
              className="px-6 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg hover:opacity-80 transition-opacity"
            >
              Back to Course
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!lesson || !course) return null;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className={`${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-black/10'} border-b sticky top-0 z-10`}>
        <div className="max-w-4xl mx-auto p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(`/courses/${courseId}`)}
                className={`p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-colors`}
              >
                <ChevronLeftIcon className="w-5 h-5" />
              </button>
              <div>
                <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                  {course.title} • Week {lesson.week.weekNumber}
                </p>
                <h1 className="text-xl font-bold">{lesson.lesson.title}</h1>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded text-sm ${darkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-black/5 text-black/70'}`}>
                {lesson.lesson.duration} min
              </span>
              {lesson.isCompleted && (
                <span className="px-3 py-1 bg-green-500 text-white rounded text-sm flex items-center gap-1">
                  <CheckIcon className="w-4 h-4" />
                  Completed
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto p-6">
        {/* Lesson Description */}
        <div className={`${darkMode ? 'bg-zinc-900/50' : 'bg-black/5'} rounded-xl p-6 mb-8`}>
          <h2 className="text-lg font-bold mb-2">About This Lesson</h2>
          <p className={`${darkMode ? 'text-zinc-300' : 'text-black/80'}`}>
            {lesson.lesson.description}
          </p>
        </div>

        {/* Lesson Content */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4">Lesson Content</h2>
          <div className={`${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-black/10'} border rounded-xl p-6`}>
            <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{ 
              __html: lesson.lesson.content.replace(/\n/g, '<br/>') 
            }} />
          </div>
        </div>

        {/* Resources */}
        {lesson.lesson.resources && lesson.lesson.resources.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Resources</h2>
            <div className="grid gap-4">
              {lesson.lesson.resources.map((resource, index) => (
                <div key={index} className={`${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-black/10'} border rounded-lg p-4`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {resource.type === 'video' ? (
                        <PlayIcon className="w-5 h-5 text-red-500" />
                      ) : (
                        <BookIcon className="w-5 h-5 text-blue-500" />
                      )}
                      <div>
                        <h4 className="font-medium">{resource.title}</h4>
                        <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                          {resource.type} • {resource.estimatedTime} min
                        </p>
                      </div>
                    </div>
                    {resource.url && resource.url !== '#' && (
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg hover:opacity-80 transition-opacity flex items-center gap-2"
                      >
                        Open
                        <ExternalLinkIcon className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Exercises */}
        {lesson.lesson.exercises && lesson.lesson.exercises.length > 0 && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4">Exercises</h2>
            <div className="grid gap-4">
              {lesson.lesson.exercises.map((exercise, index) => (
                <div key={index} className={`${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-black/10'} border rounded-lg p-4`}>
                  <h4 className="font-medium mb-2">{exercise.title}</h4>
                  <p className={`${darkMode ? 'text-zinc-300' : 'text-black/80'} mb-2`}>
                    {exercise.description}
                  </p>
                  <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                    Estimated time: {exercise.estimatedTime} minutes
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-8 border-t border-black/10 dark:border-zinc-800">
          <button
            onClick={navigateToPreviousLesson}
            className={`px-6 py-3 rounded-lg border transition-colors ${
              darkMode 
                ? 'border-zinc-700 hover:bg-zinc-800' 
                : 'border-black/20 hover:bg-black/5'
            } flex items-center gap-2`}
          >
            <ChevronLeftIcon className="w-4 h-4" />
            Previous Lesson
          </button>

          <div className="flex items-center gap-4">
            {!lesson.isCompleted && (
              <button
                onClick={markLessonComplete}
                className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
              >
                <CheckIcon className="w-4 h-4" />
                Mark Complete
              </button>
            )}
            
            <button
              onClick={navigateToNextLesson}
              className="px-6 py-3 bg-black text-white dark:bg-white dark:text-black rounded-lg hover:opacity-80 transition-opacity flex items-center gap-2"
            >
              Next Lesson
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonView;