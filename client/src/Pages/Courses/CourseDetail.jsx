import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronRightIcon, PlayIcon, BookIcon, ClockIcon } from '../../components/UI/Icons';
import { useTheme } from '../../context/ThemeContext';
import { apiService } from '../../services/api';

const CourseDetail = () => {
  const { darkMode } = useTheme();
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        const response = await apiService.courses.getById(id);
        if (response.success) {
          setCourse(response.data);
        } else {
          setError('Course not found');
        }
      } catch (err) {
        console.error('Course fetch error:', err);
        setError('Failed to load course data');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchCourse();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="p-12 max-w-7xl mx-auto">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-black/20 border-t-black dark:border-white/20 dark:border-t-white rounded-full animate-spin mx-auto mb-4"></div>
            <p className={`${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>Loading course...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-12 max-w-7xl mx-auto">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${darkMode ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-600'}`}>
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.996-.833-2.598 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-2">Course Not Found</h3>
            <p className={`${darkMode ? 'text-zinc-400' : 'text-black/60'} mb-4`}>{error}</p>
            <button 
              onClick={() => navigate('/dashboard')} 
              className="px-6 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg hover:opacity-80 transition-opacity"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!course) return null;

  return (
    <div className="p-12 max-w-7xl mx-auto">
      {/* Course Header */}
      <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
        {course.skillLevel?.toUpperCase()} LEVEL
      </div>
      
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-5xl font-bold mb-4 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
            {course.title}
          </h1>
          <p className={`text-xl ${darkMode ? 'text-zinc-400' : 'text-black/60'} mb-6 max-w-3xl`}>
            {course.description}
          </p>
          
          {/* Course Stats */}
          <div className="flex items-center gap-6 mb-8">
            <div className="flex items-center gap-2">
              <ClockIcon className="w-5 h-5" />
              <span className={`${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                {course.duration} weeks • {course.dailyTime} min/day
              </span>
            </div>
            <div className="flex items-center gap-2">
              <BookIcon className="w-5 h-5" />
              <span className={`${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                {course.weeks?.length || 0} weeks • {course.weeks?.reduce((total, week) => total + (week.lessons?.length || 0), 0)} lessons
              </span>
            </div>
          </div>
        </div>
        
        {/* Progress */}
        <div className={`${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-black/10'} border rounded-xl p-6 min-w-[300px]`}>
          <h3 className="font-bold mb-4">Course Progress</h3>
          <div className="mb-4">
            <div className={`w-full ${darkMode ? 'bg-zinc-800' : 'bg-black/5'} rounded-full h-2 mb-2`}>
              <div 
                className="bg-black dark:bg-white h-2 rounded-full transition-all duration-300" 
                style={{ width: `${course.progress?.progressPercentage || 0}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-sm">
              <span className={`${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                {course.progress?.completedLessons || 0} of {course.weeks?.reduce((total, week) => total + (week.lessons?.length || 0), 0)} lessons
              </span>
              <span className="font-medium">
                {course.progress?.progressPercentage || 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Weeks and Lessons */}
      <div className="space-y-6">
        {course.weeks?.map((week, weekIndex) => (
          <div key={weekIndex} className={`${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-black/5'} border rounded-xl p-6`}>
            <h2 className="text-2xl font-bold mb-2">Week {week.weekNumber}: {week.title}</h2>
            <p className={`${darkMode ? 'text-zinc-400' : 'text-black/60'} mb-4`}>{week.description}</p>
            
            <div className="space-y-3">
              {week.lessons?.map((lesson, lessonIndex) => (
                <LessonCard
                  key={lessonIndex}
                  weekIndex={weekIndex}
                  lessonIndex={lessonIndex}
                  lesson={lesson}
                  courseId={course._id}
                  isCompleted={course.progress?.completedLessonIds?.includes(`${weekIndex}-${lessonIndex}`)}
                />
              )) || (
                <p className={`${darkMode ? 'text-zinc-500' : 'text-black/40'} italic`}>
                  No lessons available for this week
                </p>
              )}
            </div>
          </div>
        )) || (
          <div className={`${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-white border-black/5'} border rounded-xl p-6 text-center`}>
            <p className={`${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
              No course content available yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const LessonCard = ({ weekIndex, lessonIndex, lesson, courseId, isCompleted }) => {
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const handleLessonClick = () => {
    navigate(`/courses/${courseId}/weeks/${weekIndex}/lessons/${lessonIndex}`);
  };

  const getStatus = () => {
    if (isCompleted) return 'completed';
    if (weekIndex === 0 && lessonIndex === 0) return 'active'; // First lesson is always available
    return 'locked';
  };

  const status = getStatus();

  return (
    <div 
      className={`${darkMode ? 'bg-zinc-900/50 border-zinc-800' : 'bg-black/5 border-black/10'} border rounded-lg p-4 hover:border-black dark:hover:border-white transition-all group ${status !== 'locked' ? 'cursor-pointer' : 'opacity-50'}`}
      onClick={status !== 'locked' ? handleLessonClick : undefined}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`text-2xl font-bold ${darkMode ? 'text-zinc-700' : 'text-black/20'}`}>
            {String(lessonIndex + 1).padStart(2, '0')}
          </div>
          <div>
            <h4 className="font-bold mb-1">{lesson.title}</h4>
            <div className="flex items-center gap-4 text-sm">
              <span className={`${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>
                {lesson.duration} min
              </span>
              <span className={`px-2 py-1 rounded text-xs ${darkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
                {lesson.difficulty}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {status === 'completed' && (
            <div className="bg-green-500 text-white px-3 py-1 rounded text-sm font-medium">
              ✓ Completed
            </div>
          )}
          {status === 'active' && (
            <button className="bg-black text-white dark:bg-white dark:text-black px-4 py-2 rounded font-medium hover:scale-105 transition-transform flex items-center gap-2">
              Start
              <PlayIcon className="w-4 h-4" />
            </button>
          )}
          <ChevronRightIcon className={`w-5 h-5 ${status !== 'locked' ? 'group-hover:translate-x-1' : ''} transition-transform`} />
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;