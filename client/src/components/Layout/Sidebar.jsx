import React, { useContext } from 'react';
import { 
  HomeIcon, 
  BookIcon, 
  PlusIcon, 
  TrendingUpIcon, 
  MessageIcon, 
  SettingsIcon, 
  MoonIcon, 
  SunIcon,
  LogOutIcon,
  UserIcon
} from '../UI/Icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import AuthContext from '../../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode, toggleDarkMode } = useTheme();
  const { user, logout } = useContext(AuthContext);

  const navigationItems = [
    { icon: HomeIcon, label: 'Dashboard', path: '/dashboard' },
    { icon: BookIcon, label: 'My Courses', path: '/courses' },
    { icon: PlusIcon, label: 'Create Course', path: '/create' },
    { icon: TrendingUpIcon, label: 'Progress', path: '/progress' },
    { icon: MessageIcon, label: 'Mentor Chat', path: '/mentor' },
    { icon: SettingsIcon, label: 'Settings', path: '/settings' }
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/landing');
    if (onClose) onClose();
  };

  const handleNavigation = (path) => {
    navigate(path);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex w-64 ${darkMode ? 'bg-zinc-950' : 'bg-white'} border-r ${darkMode ? 'border-zinc-900' : 'border-black/5'} flex-col fixed left-0 top-0 h-full z-30`}>
        <div className="p-6 lg:p-8 border-b border-black/5">
          <h1 className="text-xl lg:text-2xl font-bold tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
            AI CourseCrafter
          </h1>
        </div>
        
        <nav className="flex-1 p-4 lg:p-6 space-y-2">
          {navigationItems.map((item) => (
            <NavItem
              key={item.path}
              icon={item.icon}
              label={item.label}
              active={location.pathname === item.path}
              onClick={() => handleNavigation(item.path)}
            />
          ))}
        </nav>

        <div className="p-4 lg:p-6 border-t border-black/5 space-y-3">
          {/* User Profile Section */}
          <div className={`flex items-center gap-3 p-3 rounded-lg ${darkMode ? 'bg-zinc-900' : 'bg-black/5'}`}>
            <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center ${darkMode ? 'bg-zinc-800' : 'bg-black/10'}`}>
              <UserIcon className="w-4 h-4 lg:w-5 lg:h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs lg:text-sm font-medium truncate">
                {user?.firstName || user?.username || 'User'}
              </p>
              <p className={`text-xs truncate ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                {user?.email}
              </p>
            </div>
          </div>
          
          {/* Dark Mode Toggle */}
          <button 
            onClick={toggleDarkMode}
            className={`w-full flex items-center gap-3 p-3 rounded-lg ${darkMode ? 'bg-zinc-900 hover:bg-zinc-800' : 'bg-black/5 hover:bg-black/10'} transition-colors`}
          >
            {darkMode ? <SunIcon className="w-4 h-4 lg:w-5 lg:h-5" /> : <MoonIcon className="w-4 h-4 lg:w-5 lg:h-5" />}
            <span className="text-xs lg:text-sm font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          
          {/* Logout Button */}
          <button 
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${darkMode ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'}`}
          >
            <LogOutIcon className="w-4 h-4 lg:w-5 lg:h-5" />
            <span className="text-xs lg:text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <aside className={`lg:hidden fixed left-0 top-0 h-full w-64 ${darkMode ? 'bg-zinc-950' : 'bg-white'} border-r ${darkMode ? 'border-zinc-900' : 'border-black/5'} flex flex-col z-50 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="p-6 border-b border-black/5 flex items-center justify-between">
          <h1 className="text-xl font-bold tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
            AI CourseCrafter
          </h1>
          <button
            onClick={onClose}
            className={`p-1 rounded-lg ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-gray-100'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {navigationItems.map((item) => (
            <NavItem
              key={item.path}
              icon={item.icon}
              label={item.label}
              active={location.pathname === item.path}
              onClick={() => handleNavigation(item.path)}
            />
          ))}
        </nav>

        <div className="p-4 border-t border-black/5 space-y-3">
          {/* User Profile Section */}
          <div className={`flex items-center gap-3 p-3 rounded-lg ${darkMode ? 'bg-zinc-900' : 'bg-black/5'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${darkMode ? 'bg-zinc-800' : 'bg-black/10'}`}>
              <UserIcon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">
                {user?.firstName || user?.username || 'User'}
              </p>
              <p className={`text-xs truncate ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                {user?.email}
              </p>
            </div>
          </div>
          
          {/* Dark Mode Toggle */}
          <button 
            onClick={toggleDarkMode}
            className={`w-full flex items-center gap-3 p-3 rounded-lg ${darkMode ? 'bg-zinc-900 hover:bg-zinc-800' : 'bg-black/5 hover:bg-black/10'} transition-colors`}
          >
            {darkMode ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
            <span className="text-sm font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
          
          {/* Logout Button */}
          <button 
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${darkMode ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'}`}
          >
            <LogOutIcon className="w-4 h-4" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

const NavItem = ({ icon: Icon, label, active, onClick }) => {
  const { darkMode } = useTheme();
  
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 lg:px-4 py-3 rounded-lg transition-all ${
        active 
          ? darkMode 
            ? 'bg-white text-black' 
            : 'bg-black text-white'
          : darkMode
            ? 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            : 'text-black/60 hover:text-black hover:bg-black/5'
      }`}
    >
      <Icon className="w-4 h-4 lg:w-5 lg:h-5" strokeWidth={1.5} />
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
};

export default Sidebar;