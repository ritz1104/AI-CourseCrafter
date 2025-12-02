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
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sessionStartTime] = useState(new Date());
  const [sessionDuration, setSessionDuration] = useState(0);
  const [lastUpdateTime, setLastUpdateTime] = useState(new Date());
  const [realTimeTotalHours, setRealTimeTotalHours] = useState(0);

  // Calculate real-time total hours including current session
  const calculateRealTimeTotalHours = () => {
    const baseHours = stats?.totalStudyHours || 0;
    const sessionHours = sessionDuration / 60; // Convert minutes to hours
    return baseHours + sessionHours;
  };

  // Real-time clock update
  useEffect(() => {
    const clockTimer = setInterval(() => {
      setCurrentTime(new Date());
      
      // Update session duration in minutes
      const now = new Date();
      const durationMinutes = Math.floor((now - sessionStartTime) / (1000 * 60));
      setSessionDuration(durationMinutes);
      
      // Update real-time total hours
      const totalHours = calculateRealTimeTotalHours();
      setRealTimeTotalHours(totalHours);
    }, 1000);

    return () => clearInterval(clockTimer);
  }, [sessionStartTime, stats]);

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    const refreshTimer = setInterval(() => {
      fetchData(false); // Silent refresh
    }, 30000);

    return () => clearInterval(refreshTimer);
  }, []);

  const fetchData = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      const [statsResponse, progressResponse] = await Promise.all([
        apiService.user.getStats(),
        apiService.user.getProgress()
      ]);
      
      setStats(statsResponse.data);
      setProgress(progressResponse.data);
      setError(null);
      setLastUpdateTime(new Date());
    } catch (err) {
      console.error('Error fetching progress data:', err);
      setError('Failed to load progress data');
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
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

  const formatHours = (totalHours) => {
    if (totalHours < 1) {
      const minutes = Math.floor(totalHours * 60);
      return `${minutes}m`;
    }
    const hours = Math.floor(totalHours);
    const minutes = Math.floor((totalHours - hours) * 60);
    if (minutes > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${hours}h`;
  };

  const formatCurrentTime = () => {
    return currentTime.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const formatCurrentDate = () => {
    return currentTime.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getLastUpdateText = () => {
    const secondsAgo = Math.floor((currentTime - lastUpdateTime) / 1000);
    if (secondsAgo < 10) return 'Just updated';
    if (secondsAgo < 60) return `Updated ${secondsAgo}s ago`;
    const minutesAgo = Math.floor(secondsAgo / 60);
    return `Updated ${minutesAgo}m ago`;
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
    <div className="p-4 md:p-8 lg:p-12 max-w-7xl mx-auto">
      {/* Real-time Header */}
      <div className="mb-8">
        <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-4 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
          ANALYTICS • LIVE
        </div>
        
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight mb-4 lg:mb-0" style={{fontFamily: 'system-ui, -apple-system'}}>
            Your Progress
          </h1>
          
          {/* Real-time Info */}
          <div className={`text-right ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
            <div className="text-2xl md:text-3xl font-bold font-mono">
              {formatCurrentTime()}
            </div>
            <div className="text-sm md:text-base mt-1">
              {formatCurrentDate()}
            </div>
            <div className="text-xs mt-1 opacity-75">
              Session: {formatTime(sessionDuration)} • {getLastUpdateText()}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
        <StatCard 
          title="Total Hours" 
          value={formatHours(realTimeTotalHours)} 
          isLive={true}
          subtitle={sessionDuration > 0 ? `+${formatTime(sessionDuration)} this session` : undefined}
        />
        <StatCard 
          title="Courses Completed" 
          value={stats ? stats.completedCourses : 0} 
          isLive={false}
        />
        <StatCard 
          title="Current Streak" 
          value={stats ? `${stats.currentStreak} days` : '0 days'} 
          isLive={false}
        />
        <StatCard 
          title="Session Time" 
          value={formatTime(sessionDuration)} 
          isLive={true}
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

const StatCard = ({ title, value, isLive = false, subtitle }) => {
  const { darkMode } = useTheme();

  return (
    <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-6 md:p-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'} relative`}>
      {isLive && (
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-green-500 font-medium">LIVE</span>
        </div>
      )}
      <div className={`text-sm font-medium mb-3 ${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>{title}</div>
      <div className="text-3xl md:text-4xl font-bold font-mono">{value}</div>
      {subtitle && (
        <div className={`text-xs mt-2 ${darkMode ? 'text-zinc-500' : 'text-black/50'}`}>
          {subtitle}
        </div>
      )}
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