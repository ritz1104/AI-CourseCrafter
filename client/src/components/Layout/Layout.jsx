import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { useTheme } from '../../context/ThemeContext';

const Layout = ({ children }) => {
  const { darkMode } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={`min-h-screen flex ${darkMode ? 'bg-black text-white' : 'bg-[#F7F7F2] text-black'} transition-colors duration-300`}>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 lg:hidden z-40" 
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />
      
      <div className="flex-1 flex flex-col lg:ml-64">
        {/* Mobile header */}
        <div className={`lg:hidden flex items-center justify-between p-4 border-b ${darkMode ? 'border-zinc-800 bg-zinc-950' : 'border-gray-200 bg-white'}`}>
          <h1 className="text-lg font-bold">AI CourseCrafter</h1>
          <button
            onClick={() => setSidebarOpen(true)}
            className={`p-2 rounded-lg ${darkMode ? 'hover:bg-zinc-800' : 'hover:bg-gray-100'}`}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
        
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;