import React, { useState, useEffect } from 'react';
import { ChevronRightIcon } from '../../components/UI/Icons';
import { useTheme } from '../../context/ThemeContext';
import { apiService } from '../../services/api';

const ProgressStats = () => {
  const { darkMode } = useTheme();
  const [stats, setStats] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsResponse, progressResponse] = await Promise.all([
          apiService.user.getStats(),
          apiService.user.getProgress()
        ]);
        
        setStats(statsResponse.data);
        setProgress(progressResponse.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching progress data:', err);
        setError('Failed to load progress data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const getTimeAgo = (date) => {
    if (!date) return 'Never';
    const now = new Date();
    const lastStudied = new Date(date);
    const diffInMs = now - lastStudied;
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return lastStudied.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="p-12 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className={`h-6 w-24 rounded mb-6 ${darkMode ? 'bg-zinc-800' : 'bg-gray-200'}`}></div>
          <div className={`h-12 w-64 rounded mb-12 ${darkMode ? 'bg-zinc-800' : 'bg-gray-200'}`}></div>
          <div className="grid grid-cols-3 gap-6 mb-12">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-32 rounded-2xl ${darkMode ? 'bg-zinc-900' : 'bg-gray-100'}`}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-12 max-w-7xl mx-auto">
        <div className={`text-center py-12 ${darkMode ? 'text-red-400' : 'text-red-600'}`}>
          <p>{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-12 max-w-7xl mx-auto">
      <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
        ANALYTICS
      </div>
      <h1 className="text-5xl font-bold mb-12 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
        Your Progress
      </h1>

      <div className="grid grid-cols-3 gap-6 mb-12">
        <StatCard 
          title="Total Hours" 
          value={stats ? `${stats.totalStudyHours}h` : '0h'} 
        />
        <StatCard 
          title="Courses Completed" 
          value={stats ? stats.completedCourses : 0} 
        />
        <StatCard 
          title="Current Streak" 
          value={stats ? `${stats.currentStreak} days` : '0 days'} 
        />
      </div>

      <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-10 border ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
        <h3 className="text-2xl font-bold mb-8">Recent Activity</h3>
        <div className="space-y-6">
          {progress?.courses && progress.courses.length > 0 ? (
            progress.courses.slice(0, 4).map((course, index) => (
              <ActivityItem 
                key={course.courseId}
                title={`${course.status === 'completed' ? 'Completed' : 'Studying'}: ${course.title}`}
                subtitle={`${course.progress}% complete • ${formatTime(course.totalStudyTime)} studied`}
                time={getTimeAgo(course.lastStudied)}
              />
            ))
          ) : (
            <div className={`text-center py-8 ${darkMode ? 'text-zinc-500' : 'text-gray-500'}`}>
              <p>No recent activity found.</p>
              <p className="mt-2">Start learning to see your progress here!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value }) => {
  const { darkMode } = useTheme();

  return (
    <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
      <div className={`text-sm font-medium mb-3 ${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>{title}</div>
      <div className="text-4xl font-bold">{value}</div>
    </div>
  );
};

const ActivityItem = ({ title, subtitle, time }) => {
  const { darkMode } = useTheme();

  return (
    <div className="flex items-center gap-4 group cursor-pointer">
      <div className={`w-2 h-2 rounded-full ${darkMode ? 'bg-white' : 'bg-black'}`}></div>
      <div className="flex-1">
        <div className="font-medium">{title}</div>
        {subtitle && <div className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-black/50'}`}>{subtitle}</div>}
        <div className={`text-sm ${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>{time}</div>
      </div>
      <ChevronRightIcon className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
    </div>
  );
};

export default ProgressStats;