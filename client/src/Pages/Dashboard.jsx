import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronRightIcon, PlusIcon, BookIcon, TrophyIcon } from '../components/UI/Icons';
import { useTheme } from '../context/ThemeContext';
import AuthContext from '../context/AuthContext';
import { apiService } from '../services/api';
import RoadmapWeek from '../components/Dashboard/RoadmapWeek';
import ProjectCard from '../components/Dashboard/ProjectCard';

const Dashboard = () => {
  const { darkMode } = useTheme();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Handle success messages from navigation state
  useEffect(() => {
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear the message after 5 seconds
      setTimeout(() => setSuccessMessage(''), 5000);
      // Clear the location state
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, navigate, location.pathname]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const response = await apiService.user.getDashboard();
        if (response.success) {
          setDashboardData(response.data);
        } else {
          setError('Failed to load dashboard data');
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        setError('An error occurred while loading your dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleCreateCourse = () => {
    navigate('/create');
  };

  const handleContinueCourse = (courseId) => {
    navigate(`/courses/${courseId}`);
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-12 max-w-7xl mx-auto">
        <div className="flex items-center justify-center min-h-[50vh] sm:min-h-[60vh]">
          <div className="text-center">
            <div className="w-8 h-8 sm:w-12 sm:h-12 border-4 border-black/20 border-t-black dark:border-white/20 dark:border-t-white rounded-full animate-spin mx-auto mb-3 sm:mb-4"></div>
            <p className={`text-sm sm:text-base ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-12 max-w-7xl mx-auto">
        <div className="flex items-center justify-center min-h-[50vh] sm:min-h-[60vh]">
          <div className="text-center max-w-md mx-auto px-4">
            <div className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center mb-3 sm:mb-4 mx-auto ${darkMode ? 'bg-red-500/10 text-red-400' : 'bg-red-50 text-red-600'}`}>
              <svg className="w-6 h-6 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <p className={`text-lg font-medium mb-2 ${darkMode ? 'text-white' : 'text-black'}`}>Unable to load dashboard</p>
            <p className={`text-sm sm:text-base ${darkMode ? 'text-zinc-400' : 'text-black/60'} mb-4`}>{error}</p>
            <button 
              onClick={() => window.location.reload()} 
              className="px-4 sm:px-6 py-2 bg-black text-white dark:bg-white dark:text-black rounded-lg hover:opacity-80 transition-opacity text-sm sm:text-base"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeCourses = dashboardData?.activeCourses || [];
  const weeklyGoal = dashboardData?.weeklyGoal || {};
  const stats = dashboardData?.stats || {};
  const upcomingLessons = dashboardData?.upcomingLessons || [];

  return (
    <div className="p-4 sm:p-6 lg:p-12 max-w-7xl mx-auto">
      {/* Success Message */}
      {successMessage && (
        <div className={`mb-4 sm:mb-6 p-4 rounded-lg border ${darkMode ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-green-50 border-green-200 text-green-800'}`}>
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {successMessage}
          </div>
        </div>
      )}
      
      {/* Hero Section */}
      <div className="mb-8 sm:mb-12 lg:mb-16">
        <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-4 sm:mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
          AI COURSECRAFTER DASHBOARD
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-6xl font-bold mb-3 sm:mb-4 tracking-tight leading-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
          Welcome back, {dashboardData?.user?.name || user?.firstName || 'Learner'}
        </h1>
        <p className={`text-lg sm:text-xl ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
          Continue your journey to mastery
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <StatCard
          icon={BookIcon}
          title="Total Courses"
          value={stats.totalCourses || 0}
          subtitle="courses in progress"
          darkMode={darkMode}
        />
        <StatCard
          icon={TrophyIcon}
          title="Current Streak"
          value={`${stats.currentStreak || 0} days`}
          subtitle="keep it up!"
          darkMode={darkMode}
        />
        <StatCard
          icon={ChevronRightIcon}
          title="Study Time"
          value={`${Math.round((stats.totalStudyTime || 0) / 60)}h`}
          subtitle="total learning hours"
          darkMode={darkMode}
        />
      </div>

      {/* Active Course or Create Course CTA */}
      {activeCourses.length > 0 ? (
        <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-10 mb-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
          <div className="flex items-start justify-between mb-8">
            <div>
              <div className={`text-sm font-medium mb-2 ${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>ACTIVE COURSE</div>
              <h2 className="text-3xl font-bold mb-3" style={{fontFamily: 'system-ui, -apple-system'}}>
                {activeCourses[0].title}
              </h2>
              <p className={darkMode ? 'text-zinc-400' : 'text-black/60'}>
                {activeCourses[0].totalWeeks} weeks program · Week {activeCourses[0].completedWeeks + 1} of {activeCourses[0].totalWeeks}
              </p>
            </div>
            <button 
              onClick={() => handleContinueCourse(activeCourses[0].id)}
              className="bg-black text-white dark:bg-white dark:text-black px-8 py-4 rounded-xl font-medium hover:scale-105 transition-transform flex items-center gap-2"
            >
              Continue Learning
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between items-center mb-3">
              <span className={`text-sm font-medium ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>Overall Progress</span>
              <span className="text-sm font-bold">{Math.round(activeCourses[0].progress)}%</span>
            </div>
            <div className={`h-2 ${darkMode ? 'bg-zinc-900' : 'bg-black/5'} rounded-full overflow-hidden`}>
              <div 
                className="h-full bg-black dark:bg-white rounded-full transition-all duration-500"
                style={{ width: `${activeCourses[0].progress}%` }}
              ></div>
            </div>
          </div>
        </div>
      ) : (
        <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-10 mb-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'} text-center`}>
          <div className="max-w-lg mx-auto">
            <PlusIcon className={`w-16 h-16 mx-auto mb-6 ${darkMode ? 'text-zinc-600' : 'text-black/30'}`} />
            <h2 className="text-2xl font-bold mb-4" style={{fontFamily: 'system-ui, -apple-system'}}>
              Ready to start learning?
            </h2>
            <p className={`mb-8 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
              Create your first AI-powered course and begin your journey to mastery.
            </p>
            <button 
              onClick={handleCreateCourse}
              className="bg-black text-white dark:bg-white dark:text-black px-8 py-4 rounded-xl font-medium hover:scale-105 transition-transform flex items-center gap-2 mx-auto"
            >
              Create First Course
              <PlusIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Weekly Goal Progress */}
      {weeklyGoal.targetMinutes > 0 && (
        <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-8 mb-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Weekly Goal</h3>
            <span className="text-sm font-medium">{weeklyGoal.progressPercentage}%</span>
          </div>
          <div className={`h-3 ${darkMode ? 'bg-zinc-900' : 'bg-black/5'} rounded-full overflow-hidden mb-4`}>
            <div 
              className="h-full bg-black dark:bg-white rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, weeklyGoal.progressPercentage)}%` }}
            ></div>
          </div>
          <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
            {Math.round(weeklyGoal.currentMinutes / 60 * 10) / 10} / {Math.round(weeklyGoal.targetMinutes / 60)} hours this week
          </p>
        </div>
      )}

      {/* Active Courses List */}
      {activeCourses.length > 1 && (
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-6" style={{fontFamily: 'system-ui, -apple-system'}}>
            Your Active Courses
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {activeCourses.slice(1).map(course => (
              <CourseCard 
                key={course.id}
                course={course}
                onContinue={() => handleContinueCourse(course.id)}
                darkMode={darkMode}
              />
            ))}
          </div>
        </div>
      )}

      {/* Upcoming Lessons */}
      {upcomingLessons.length > 0 && (
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-6" style={{fontFamily: 'system-ui, -apple-system'}}>
            Next Up
          </h3>
          <div className="space-y-4">
            {upcomingLessons.map((lesson, index) => (
              <LessonCard 
                key={index}
                lesson={lesson}
                darkMode={darkMode}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Helper Components
const StatCard = ({ icon: Icon, title, value, subtitle, darkMode }) => (
  <div className={`${darkMode ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-black/5'} rounded-xl p-6 border`}>
    <div className="flex items-center gap-3 mb-4">
      <Icon className={`w-6 h-6 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`} />
      <h4 className={`font-medium ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>{title}</h4>
    </div>
    <div className="text-2xl font-bold mb-1">{value}</div>
    <p className={`text-sm ${darkMode ? 'text-zinc-500' : 'text-black/50'}`}>{subtitle}</p>
  </div>
);

const CourseCard = ({ course, onContinue, darkMode }) => (
  <div className={`${darkMode ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-black/5'} rounded-xl p-6 border hover:scale-[1.02] transition-transform cursor-pointer`} onClick={onContinue}>
    <h4 className="text-lg font-bold mb-2">{course.title}</h4>
    <p className={`text-sm mb-4 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
      Week {course.completedWeeks + 1} of {course.totalWeeks} • {Math.round(course.progress)}% complete
    </p>
    {course.techStack && course.techStack.length > 0 && (
      <div className="flex flex-wrap gap-2 mb-4">
        {course.techStack.slice(0, 3).map((tech, index) => (
          <span key={index} className={`px-2 py-1 text-xs rounded-md ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
            {tech}
          </span>
        ))}
      </div>
    )}
    <div className={`h-2 ${darkMode ? 'bg-zinc-900' : 'bg-black/5'} rounded-full overflow-hidden`}>
      <div 
        className="h-full bg-black dark:bg-white rounded-full transition-all duration-300"
        style={{ width: `${course.progress}%` }}
      ></div>
    </div>
  </div>
);

const LessonCard = ({ lesson, darkMode }) => (
  <div className={`${darkMode ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-black/5'} rounded-xl p-6 border flex items-center justify-between`}>
    <div>
      <h4 className="font-medium mb-1">{lesson.lessonTitle}</h4>
      <p className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
        {lesson.courseTitle} • {lesson.weekTitle}
      </p>
    </div>
    <div className={`text-sm font-medium px-3 py-1 rounded-md ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
      {lesson.estimatedDuration || '30'} min
    </div>
  </div>
);

export default Dashboard;