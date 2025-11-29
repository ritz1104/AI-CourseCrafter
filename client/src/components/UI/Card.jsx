import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const Card = ({ 
  children, 
  className = '', 
  padding = 'lg',
  hover = false,
  onClick,
  ...props 
}) => {
  const { darkMode } = useTheme();

  const baseClasses = `rounded-2xl border transition-all ${
    darkMode ? 'bg-zinc-950 border-zinc-900' : 'bg-white border-black/5'
  }`;

  const paddingClasses = {
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10'
  };

  const hoverClasses = hover 
    ? `cursor-pointer hover:border-black dark:hover:border-white ${onClick ? 'hover:scale-[1.02]' : ''}` 
    : '';

  return (
    <div
      className={`${baseClasses} ${paddingClasses[padding]} ${hoverClasses} ${className}`}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;