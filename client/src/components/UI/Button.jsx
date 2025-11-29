import React from 'react';
import { useTheme } from '../../context/ThemeContext';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  onClick, 
  disabled = false,
  ...props 
}) => {
  const { darkMode } = useTheme();

  const baseClasses = 'font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2';
  
  const variants = {
    primary: darkMode 
      ? 'bg-white text-black hover:bg-gray-100 focus:ring-white' 
      : 'bg-black text-white hover:bg-gray-900 focus:ring-black',
    secondary: darkMode 
      ? 'bg-zinc-900 text-white hover:bg-zinc-800 focus:ring-zinc-500' 
      : 'bg-black/5 text-black hover:bg-black/10 focus:ring-black/20',
    outline: darkMode 
      ? 'border border-zinc-700 text-white hover:bg-zinc-900 focus:ring-zinc-500' 
      : 'border border-black/20 text-black hover:bg-black/5 focus:ring-black/20'
  };

  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-6 py-4 text-base'
  };

  const disabledClasses = 'opacity-50 cursor-not-allowed';

  return (
    <button
      className={`
        ${baseClasses} 
        ${variants[variant]} 
        ${sizes[size]} 
        ${disabled ? disabledClasses : 'hover:scale-105'} 
        ${className}
      `}
      onClick={onClick}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;