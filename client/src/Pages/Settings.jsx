import React, { useState, useEffect, useContext } from 'react';
import { useTheme } from '../context/ThemeContext';
import AuthContext from '../context/AuthContext';
import { apiService } from '../services/api';

const Settings = () => {
  const { darkMode } = useTheme();
  const { user, setUser } = useContext(AuthContext);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await apiService.auth.getProfile();
        setUserProfile(response.data);
      } catch (error) {
        console.error('Error fetching profile:', error);
        setMessage({ type: 'error', text: 'Failed to load profile data' });
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const handleToggle = async (setting) => {
    if (!userProfile) return;
    
    const newPreferences = {
      ...userProfile.preferences,
      notifications: {
        ...userProfile.preferences.notifications,
        [setting]: !userProfile.preferences.notifications[setting]
      }
    };

    setUserProfile({
      ...userProfile,
      preferences: newPreferences
    });

    // Save to backend
    try {
      setSaving(true);
      await apiService.user.updateSettings({ preferences: newPreferences });
      setMessage({ type: 'success', text: 'Settings updated successfully!' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Error updating settings:', error);
      setMessage({ type: 'error', text: 'Failed to save settings' });
      // Revert on error
      setUserProfile(userProfile);
    } finally {
      setSaving(false);
    }
  };

  const formatTimeCommitment = (minutes) => {
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60);
      const remainingMins = minutes % 60;
      return remainingMins > 0 ? `${hours}h ${remainingMins}m` : `${hours} hour${hours > 1 ? 's' : ''}`;
    }
    return `${minutes} minutes`;
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-12 lg:ml-64 max-w-4xl mx-auto">
        <div className="animate-pulse">
          <div className={`h-6 w-32 rounded mb-4 sm:mb-6 ${darkMode ? 'bg-zinc-800' : 'bg-gray-200'}`}></div>
          <div className={`h-12 w-48 rounded mb-8 sm:mb-12 ${darkMode ? 'bg-zinc-800' : 'bg-gray-200'}`}></div>
          <div className="space-y-6 sm:space-y-8">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-32 rounded-2xl ${darkMode ? 'bg-zinc-900' : 'bg-gray-100'}`}></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-12 lg:ml-64 max-w-4xl mx-auto">
      <div className={`inline-block px-3 sm:px-4 py-1 rounded-full text-xs font-medium mb-4 sm:mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
        PREFERENCES
      </div>
      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-8 sm:mb-12 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
        Settings
      </h1>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.type === 'success' 
            ? darkMode ? 'bg-green-900/50 text-green-200 border border-green-800' : 'bg-green-50 text-green-800 border border-green-200'
            : darkMode ? 'bg-red-900/50 text-red-200 border border-red-800' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="space-y-8">
        <SettingsSection title="Account" darkMode={darkMode}>
          <SettingsItem 
            label="Email" 
            value={userProfile?.email || 'Not provided'} 
            darkMode={darkMode} 
          />
          <SettingsItem 
            label="Name" 
            value={userProfile?.firstName && userProfile?.lastName 
              ? `${userProfile.firstName} ${userProfile.lastName}` 
              : userProfile?.username || 'Not set'
            } 
            darkMode={darkMode} 
          />
          <SettingsItem 
            label="Member Since" 
            value={userProfile?.createdAt 
              ? new Date(userProfile.createdAt).toLocaleDateString()
              : 'Unknown'
            } 
            darkMode={darkMode} 
          />
        </SettingsSection>

        <SettingsSection title="Learning Preferences" darkMode={darkMode}>
          <SettingsItem 
            label="Daily Time Commitment" 
            value={formatTimeCommitment(userProfile?.preferences?.dailyTimeCommitment || 60)} 
            darkMode={darkMode} 
          />
          <SettingsItem 
            label="Skill Level" 
            value={userProfile?.preferences?.skillLevel || 'Beginner'} 
            darkMode={darkMode} 
          />
          <SettingsItem 
            label="Learning Style" 
            value={userProfile?.preferences?.learningStyle || 'Mixed'} 
            darkMode={darkMode} 
          />
          <SettingsItem 
            label="Focus Areas" 
            value={userProfile?.preferences?.focusAreas?.join(', ') || 'General Programming'} 
            darkMode={darkMode} 
          />
        </SettingsSection>

        <SettingsSection title="Notifications" darkMode={darkMode}>
          <SettingsToggle 
            label="Daily Reminders" 
            enabled={userProfile?.preferences?.notifications?.dailyReminders ?? true}
            darkMode={darkMode}
            onToggle={() => handleToggle('dailyReminders')}
            disabled={saving}
          />
          <SettingsToggle 
            label="Progress Updates" 
            enabled={userProfile?.preferences?.notifications?.progressUpdates ?? true}
            darkMode={darkMode}
            onToggle={() => handleToggle('progressUpdates')}
            disabled={saving}
          />
          <SettingsToggle 
            label="Course Recommendations" 
            enabled={userProfile?.preferences?.notifications?.courseRecommendations ?? false}
            darkMode={darkMode}
            onToggle={() => handleToggle('courseRecommendations')}
            disabled={saving}
          />
          <SettingsToggle 
            label="Mentor Messages" 
            enabled={userProfile?.preferences?.notifications?.mentorMessages ?? true}
            darkMode={darkMode}
            onToggle={() => handleToggle('mentorMessages')}
            disabled={saving}
          />
        </SettingsSection>

        <SettingsSection title="Statistics" darkMode={darkMode}>
          <SettingsItem 
            label="Total Courses" 
            value={userProfile?.stats?.totalCourses || 0} 
            darkMode={darkMode} 
          />
          <SettingsItem 
            label="Completed Courses" 
            value={userProfile?.stats?.completedCourses || 0} 
            darkMode={darkMode} 
          />
          <SettingsItem 
            label="Current Streak" 
            value={`${userProfile?.stats?.currentStreak || 0} days`} 
            darkMode={darkMode} 
          />
          <SettingsItem 
            label="Total Study Time" 
            value={formatTimeCommitment(userProfile?.stats?.totalStudyTime || 0)} 
            darkMode={darkMode} 
          />
        </SettingsSection>
      </div>
    </div>
  );
};

const SettingsSection = ({ title, children, darkMode }) => (
  <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
    <h3 className="text-xl font-bold mb-6">{title}</h3>
    <div className="space-y-4">
      {children}
    </div>
  </div>
);

const SettingsItem = ({ label, value, darkMode }) => (
  <div className="flex items-center justify-between py-2">
    <span className={`font-medium ${darkMode ? 'text-zinc-300' : 'text-black'}`}>{label}</span>
    <span className={`${darkMode ? 'text-zinc-500' : 'text-black/60'}`}>{value}</span>
  </div>
);

const SettingsToggle = ({ label, enabled, darkMode, onToggle, disabled }) => (
  <div className="flex items-center justify-between py-2">
    <span className={`font-medium ${darkMode ? 'text-zinc-300' : 'text-black'}`}>{label}</span>
    <button 
      onClick={onToggle}
      disabled={disabled}
      className={`w-12 h-6 rounded-full transition-colors ${enabled ? 'bg-black dark:bg-white' : darkMode ? 'bg-zinc-800' : 'bg-black/10'} relative disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <div className={`w-4 h-4 rounded-full bg-white dark:bg-black transition-transform absolute top-1 ${enabled ? 'translate-x-7' : 'translate-x-1'}`}></div>
    </button>
  </div>
);

export default Settings;