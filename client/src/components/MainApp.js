import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Home, BookOpen, Plus, TrendingUp, MessageSquare, Settings, ChevronRight, Play, CheckCircle2, Circle, Moon, Sun } from 'lucide-react';
import Login from './Login';
import Register from './Register';

const MainApp = () => {
  const { user } = useAuth();
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);

  const handleAuthSuccess = () => {
    setShowAuth(false);
  };

  // Show landing page if not authenticated
  if (!user && !showAuth) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-black text-white' : 'bg-[#F7F7F2] text-black'} transition-colors duration-300`}>
        <div className="text-center max-w-4xl mx-auto px-8">
          <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
            ELITE LEARNING PLATFORM
          </div>
          <h1 className="text-7xl font-bold mb-6 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
            AI CourseCrafter
          </h1>
          <p className={`text-2xl mb-12 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
            Elite AI-powered learning roadmaps for the future
          </p>
          
          <div className="flex gap-6 justify-center mb-12">
            <button 
              onClick={() => { setShowAuth(true); setIsLogin(false); }}
              className="bg-black text-white dark:bg-white dark:text-black px-12 py-6 rounded-xl text-lg font-medium hover:scale-105 transition-transform"
            >
              Start Your Journey
            </button>
            <button 
              onClick={() => { setShowAuth(true); setIsLogin(true); }}
              className={`px-12 py-6 rounded-xl text-lg font-medium border-2 ${darkMode ? 'border-white text-white hover:bg-white hover:text-black' : 'border-black text-black hover:bg-black hover:text-white'} transition-all`}
            >
              Sign In
            </button>
          </div>

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`inline-flex items-center gap-3 px-6 py-3 rounded-lg ${darkMode ? 'bg-zinc-900 hover:bg-zinc-800' : 'bg-black/5 hover:bg-black/10'} transition-colors`}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="text-sm font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </div>
    );
  }

  // Show authentication forms
  if (showAuth) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-black text-white' : 'bg-[#F7F7F2] text-black'} transition-colors duration-300`}>
        {isLogin ? (
          <Login
            onSuccess={handleAuthSuccess}
            onSwitchToRegister={() => setIsLogin(false)}
          />
        ) : (
          <Register
            onSuccess={handleAuthSuccess}
            onSwitchToLogin={() => setIsLogin(true)}
          />
        )}
      </div>
    );
  }

  const screens = {
    dashboard: <Dashboard darkMode={darkMode} setActiveScreen={setActiveScreen} />,
    courses: <CourseDetail darkMode={darkMode} />,
    progress: <ProgressStats darkMode={darkMode} />,
    mentor: <MentorChat darkMode={darkMode} />
  };

  return (
    <div className={`min-h-screen flex ${darkMode ? 'bg-black text-white' : 'bg-[#F7F7F2] text-black'} transition-colors duration-300`}>
      {/* Sidebar */}
      <aside className={`w-64 ${darkMode ? 'bg-zinc-950' : 'bg-white'} border-r ${darkMode ? 'border-zinc-900' : 'border-black/5'} flex flex-col`}>
        <div className="p-8 border-b border-black/5">
          <h1 className="text-2xl font-bold tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
            AI CourseCrafter
          </h1>
        </div>
        
        <nav className="flex-1 p-6 space-y-2">
          <NavItem icon={Home} label="Dashboard" active={activeScreen === 'dashboard'} onClick={() => setActiveScreen('dashboard')} darkMode={darkMode} />
          <NavItem icon={BookOpen} label="My Courses" active={activeScreen === 'courses'} onClick={() => setActiveScreen('courses')} darkMode={darkMode} />
          <NavItem icon={Plus} label="Create Course" onClick={() => setActiveScreen('dashboard')} darkMode={darkMode} />
          <NavItem icon={TrendingUp} label="Progress" active={activeScreen === 'progress'} onClick={() => setActiveScreen('progress')} darkMode={darkMode} />
          <NavItem icon={MessageSquare} label="Mentor Chat" active={activeScreen === 'mentor'} onClick={() => setActiveScreen('mentor')} darkMode={darkMode} />
          <NavItem icon={Settings} label="Settings" onClick={() => setActiveScreen('dashboard')} darkMode={darkMode} />
        </nav>

        <div className="p-6 border-t border-black/5">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`w-full flex items-center gap-3 p-3 rounded-lg ${darkMode ? 'bg-zinc-900 hover:bg-zinc-800' : 'bg-black/5 hover:bg-black/10'} transition-colors`}
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="text-sm font-medium">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {screens[activeScreen]}
      </main>
    </div>
  );
};

const NavItem = ({ icon: Icon, label, active, onClick, darkMode }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      active 
        ? darkMode 
          ? 'bg-white text-black' 
          : 'bg-black text-white'
        : darkMode
          ? 'text-zinc-400 hover:text-white hover:bg-zinc-900'
          : 'text-black/60 hover:text-black hover:bg-black/5'
    }`}
  >
    <Icon className="w-5 h-5" strokeWidth={1.5} />
    <span className="text-sm font-medium">{label}</span>
  </button>
);

const Dashboard = ({ darkMode, setActiveScreen }) => {
  const { user } = useAuth();
  
  return (
    <div className="p-12 max-w-7xl mx-auto">
      {/* Hero Section */}
      <div className="mb-16">
        <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
          ELITE LEARNING PLATFORM
        </div>
        <h1 className="text-6xl font-bold mb-4 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
          Welcome back, {user?.username || 'Learner'}
        </h1>
        <p className={`text-xl ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
          Continue your journey to mastery
        </p>
      </div>

      {/* Current Course Summary */}
      <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-10 mb-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
        <div className="flex items-start justify-between mb-8">
          <div>
            <div className={`text-sm font-medium mb-2 ${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>CURRENT COURSE</div>
            <h2 className="text-3xl font-bold mb-3" style={{fontFamily: 'system-ui, -apple-system'}}>
              Advanced Machine Learning
            </h2>
            <p className={darkMode ? 'text-zinc-400' : 'text-black/60'}>
              12-week intensive program · Week 4 of 12
            </p>
          </div>
          <button className="bg-black text-white dark:bg-white dark:text-black px-8 py-4 rounded-xl font-medium hover:scale-105 transition-transform flex items-center gap-2">
            Continue Learning
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-3">
            <span className={`text-sm font-medium ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>Overall Progress</span>
            <span className="text-sm font-bold">33%</span>
          </div>
          <div className={`h-2 ${darkMode ? 'bg-zinc-900' : 'bg-black/5'} rounded-full overflow-hidden`}>
            <div className="h-full bg-black dark:bg-white w-1/3 rounded-full transition-all duration-500"></div>
          </div>
        </div>
      </div>

      {/* Week-wise Roadmap */}
      <div className="mb-8">
        <h3 className="text-2xl font-bold mb-6" style={{fontFamily: 'system-ui, -apple-system'}}>
          Learning Roadmap
        </h3>
        <div className="grid grid-cols-1 gap-4">
          <RoadmapWeek week={1} title="Foundations & Setup" status="completed" darkMode={darkMode} />
          <RoadmapWeek week={2} title="Neural Networks Basics" status="completed" darkMode={darkMode} />
          <RoadmapWeek week={3} title="Deep Learning Architectures" status="completed" darkMode={darkMode} />
          <RoadmapWeek week={4} title="Computer Vision" status="active" progress={60} darkMode={darkMode} />
          <RoadmapWeek week={5} title="Natural Language Processing" status="locked" darkMode={darkMode} />
          <RoadmapWeek week={6} title="Transformers & Attention" status="locked" darkMode={darkMode} />
        </div>
      </div>

      {/* Project Cards */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <ProjectCard 
          title="Mini Project #3"
          description="Build an image classifier with CNNs"
          status="In Progress"
          darkMode={darkMode}
        />
        <ProjectCard 
          title="Capstone Project"
          description="End-to-end ML system deployment"
          status="Locked"
          accent
          darkMode={darkMode}
        />
      </div>
    </div>
  );
};

const RoadmapWeek = ({ week, title, status, progress, darkMode }) => {
  const getIcon = () => {
    if (status === 'completed') return <CheckCircle2 className="w-5 h-5" />;
    if (status === 'active') return <Play className="w-5 h-5" />;
    return <Circle className="w-5 h-5" />;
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
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </div>
        )}
        {status === 'completed' && (
          <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
        )}
      </div>
    </div>
  );
};

const ProjectCard = ({ title, description, status, accent, darkMode }) => (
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

const CourseDetail = ({ darkMode }) => (
  <div className="p-12 max-w-7xl mx-auto">
    <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
      COURSE DETAILS
    </div>
    <h1 className="text-5xl font-bold mb-12 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
      Week 4: Computer Vision
    </h1>

    <div className="space-y-4">
      <DayCard day={1} title="Introduction to CNNs" duration="2h 30m" status="completed" darkMode={darkMode} />
      <DayCard day={2} title="Convolutional Layers Deep Dive" duration="3h 15m" status="completed" darkMode={darkMode} />
      <DayCard day={3} title="Pooling & Batch Normalization" duration="2h 45m" status="active" darkMode={darkMode} />
      <DayCard day={4} title="ResNet Architecture" duration="3h" status="locked" darkMode={darkMode} />
      <DayCard day={5} title="Object Detection Basics" duration="3h 30m" status="locked" darkMode={darkMode} />
    </div>
  </div>
);

const DayCard = ({ day, title, duration, status, darkMode }) => (
  <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-xl p-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'} hover:border-black dark:hover:border-white transition-all group cursor-pointer`}>
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-6">
        <div className={`text-4xl font-bold ${darkMode ? 'text-zinc-800' : 'text-black/10'}`}>
          {String(day).padStart(2, '0')}
        </div>
        <div>
          <h4 className="text-xl font-bold mb-1">{title}</h4>
          <p className={`text-sm ${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>{duration}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        {status === 'completed' && (
          <div className="bg-black text-white dark:bg-white dark:text-black px-4 py-2 rounded-lg text-sm font-medium">
            Completed
          </div>
        )}
        {status === 'active' && (
          <button className="bg-black text-white dark:bg-white dark:text-black px-6 py-3 rounded-lg font-medium hover:scale-105 transition-transform flex items-center gap-2">
            Resume
            <Play className="w-4 h-4" />
          </button>
        )}
        <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
      </div>
    </div>
  </div>
);

const ProgressStats = ({ darkMode }) => (
  <div className="p-12 max-w-7xl mx-auto">
    <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
      ANALYTICS
    </div>
    <h1 className="text-5xl font-bold mb-12 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
      Your Progress
    </h1>

    <div className="grid grid-cols-3 gap-6 mb-12">
      <StatCard title="Total Hours" value="87.5" darkMode={darkMode} />
      <StatCard title="Courses Completed" value="3" darkMode={darkMode} />
      <StatCard title="Current Streak" value="12 days" darkMode={darkMode} />
    </div>

    <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-10 border ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
      <h3 className="text-2xl font-bold mb-8">Recent Activity</h3>
      <div className="space-y-6">
        <ActivityItem title="Completed Day 3: Pooling & Batch Normalization" time="2 hours ago" darkMode={darkMode} />
        <ActivityItem title="Submitted Mini Project #2" time="1 day ago" darkMode={darkMode} />
        <ActivityItem title="Achieved 90% on Week 3 Quiz" time="3 days ago" darkMode={darkMode} />
        <ActivityItem title="Started Week 4: Computer Vision" time="5 days ago" darkMode={darkMode} />
      </div>
    </div>
  </div>
);

const StatCard = ({ title, value, darkMode }) => (
  <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
    <div className={`text-sm font-medium mb-3 ${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>{title}</div>
    <div className="text-4xl font-bold">{value}</div>
  </div>
);

const ActivityItem = ({ title, time, darkMode }) => (
  <div className="flex items-center gap-4 group cursor-pointer">
    <div className={`w-2 h-2 rounded-full ${darkMode ? 'bg-white' : 'bg-black'}`}></div>
    <div className="flex-1">
      <div className="font-medium">{title}</div>
      <div className={`text-sm ${darkMode ? 'text-zinc-500' : 'text-black/40'}`}>{time}</div>
    </div>
    <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
  </div>
);

const MentorChat = ({ darkMode }) => (
  <div className="p-12 max-w-7xl mx-auto h-full flex flex-col">
    <div className={`inline-block px-4 py-1 rounded-full text-xs font-medium mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
      AI MENTOR
    </div>
    <h1 className="text-5xl font-bold mb-12 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
      Chat with Mentor
    </h1>

    <div className={`flex-1 ${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-8 border ${darkMode ? 'border-zinc-900' : 'border-black/5'} flex flex-col`}>
      <div className="flex-1 space-y-6 mb-6 overflow-auto">
        <ChatMessage 
          sender="mentor" 
          message="Hello! I see you're working on Computer Vision. How can I help you today?"
          darkMode={darkMode}
        />
        <ChatMessage 
          sender="user" 
          message="Can you explain how batch normalization works in CNNs?"
          darkMode={darkMode}
        />
        <ChatMessage 
          sender="mentor" 
          message="Batch normalization normalizes the inputs of each layer to have zero mean and unit variance. This helps with faster training and better gradient flow. Would you like me to break down the mathematical formula?"
          darkMode={darkMode}
        />
      </div>
      
      <div className={`flex gap-3 pt-6 border-t ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
        <input 
          type="text" 
          placeholder="Ask your mentor anything..."
          className={`flex-1 px-6 py-4 rounded-xl ${darkMode ? 'bg-zinc-900 text-white placeholder-zinc-600' : 'bg-black/5 text-black placeholder-black/40'} border-none outline-none`}
        />
        <button className="bg-black text-white dark:bg-white dark:text-black px-8 py-4 rounded-xl font-medium hover:scale-105 transition-transform">
          Send
        </button>
      </div>
    </div>
  </div>
);

const ChatMessage = ({ sender, message, darkMode }) => (
  <div className={`flex ${sender === 'user' ? 'justify-end' : 'justify-start'}`}>
    <div className={`max-w-2xl px-6 py-4 rounded-2xl ${
      sender === 'user' 
        ? 'bg-black text-white dark:bg-white dark:text-black' 
        : darkMode ? 'bg-zinc-900' : 'bg-black/5'
    }`}>
      {message}
    </div>
  </div>
);

export default MainApp;