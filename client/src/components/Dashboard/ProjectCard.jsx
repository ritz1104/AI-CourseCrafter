import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const ProjectCard = ({ title, description, status, accent }) => {
  const { darkMode } = useTheme();

  return (
    <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'} hover:border-black dark:hover:border-white transition-all group cursor-pointer`}>
      <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-4 ${
        status === 'In Progress' 
          ? 'bg-black text-white dark:bg-white dark:text-black' 
          : darkMode ? 'bg-zinc-900 text-zinc-500' : 'bg-black/5 text-black/40'
      }`}>
        {status}
      </div>
      <h4 className="text-xl font-bold mb-2">{title}</h4>
      <p className={darkMode ? 'text-zinc-400' : 'text-black/60'}>{description}</p>
    </div>
  );
};

export default ProjectCard;