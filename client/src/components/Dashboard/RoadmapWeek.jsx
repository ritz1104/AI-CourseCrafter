import React from 'react';
import { CheckCircleIcon, PlayIcon, CircleIcon, ChevronRightIcon } from '../UI/Icons';
import { useTheme } from '../../context/ThemeContext';

const RoadmapWeek = ({ week, title, status, progress }) => {
  const { darkMode } = useTheme();

  const getIcon = () => {
    if (status === 'completed') return <CheckCircleIcon className="w-5 h-5" />;
    if (status === 'active') return <PlayIcon className="w-5 h-5" />;
    return <CircleIcon className="w-5 h-5" />;
  };

  return (
    <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-xl p-6 border ${darkMode ? 'border-zinc-900' : 'border-black/5'} hover:border-black dark:hover:border-white transition-all group cursor-pointer`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className={`${
            status === 'completed' ? 'bg-black text-white dark:bg-white dark:text-black' : 
            status === 'active' ? 'bg-black text-white dark:bg-white dark:text-black' :
            darkMode ? 'bg-zinc-900 text-zinc-600' : 'bg-black/5 text-black/30'
          } w-12 h-12 rounded-lg flex items-center justify-center transition-colors`}>
            {getIcon()}
          </div>
          <div>
            <div className={`text-xs font-medium mb-1 ${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>WEEK {week}</div>
            <div className="font-bold text-lg">{title}</div>
          </div>
        </div>
        {status === 'active' && progress && (
          <div className="flex items-center gap-3">
            <div className={`text-sm font-medium ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>{progress}%</div>
            <ChevronRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </div>
        )}
        {status === 'completed' && (
          <ChevronRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        )}
      </div>
    </div>
  );
};

export default RoadmapWeek;