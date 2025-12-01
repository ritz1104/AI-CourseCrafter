import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { 
  MailIcon, 
  LockIcon, 
  ChromeIcon, 
  ArrowRightIcon, 
  SparklesIcon, 
  BrainIcon, 
  Code2Icon, 
  ZapIcon 
} from '../components/UI/Icons';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [focusedField, setFocusedField] = useState(null);
  const [errors, setErrors] = useState('');
  
  const { login, isLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrors('');
    
    if (!email || !password) {
      setErrors('Please fill in all fields');
      return;
    }

    try {
      const result = await login({ email, password });
      if (result.success) {
        navigate('/dashboard');
      } else {
        setErrors(result.error);
      }
    } catch (error) {
      setErrors('An error occurred during login');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F2] flex">
      {/* Left Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 lg:p-16">
        <div className="w-full max-w-md">
          {/* Logo & Header */}
          <div className="mb-8 sm:mb-12">
            <div className="flex items-center gap-3 mb-6 sm:mb-8">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-black rounded-lg flex items-center justify-center">
                <BrainIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
                AI CourseCrafter
              </h1>
            </div>
            
            <h2 className="text-3xl sm:text-4xl font-bold mb-3 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
              Welcome back
            </h2>
            <p className="text-black/60 text-base sm:text-lg">
              Continue your learning journey
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-black/5 shadow-sm">
            <form onSubmit={handleLogin} className="space-y-4 sm:space-y-6">
              {/* Error Message */}
              {errors && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-3 sm:px-4 py-3 rounded-lg text-sm">
                  {errors}
                </div>
              )}
              
              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium mb-3 text-black/70">
                  Email Address
                </label>
                <div className="relative">
                  <MailIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/30" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="you@example.com"
                    className={`w-full pl-12 pr-4 py-4 bg-[#F7F7F2] border ${
                      focusedField === 'email' ? 'border-black' : 'border-black/10'
                    } rounded-xl outline-none transition-all placeholder-black/30`}
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium mb-3 text-black/70">
                  Password
                </label>
                <div className="relative">
                  <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/30" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="••••••••"
                    className={`w-full pl-12 pr-4 py-4 bg-[#F7F7F2] border ${
                      focusedField === 'password' ? 'border-black' : 'border-black/10'
                    } rounded-xl outline-none transition-all placeholder-black/30`}
                  />
                </div>
              </div>

              {/* Forgot Password */}
              <div className="flex justify-end">
                <button type="button" className="text-sm text-black/60 hover:text-black transition-colors">
                  Forgot password?
                </button>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full text-white py-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2 group ${
                  isLoading 
                    ? 'bg-black/50 cursor-not-allowed' 
                    : 'bg-black hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {isLoading ? 'Logging in...' : 'Login'}
                {!isLoading && (
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                )}
              </button>

              {/* Divider */}
              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-black/10"></div>
                </div>
                <div className="relative flex justify-center">
                  <span className="px-4 bg-white text-sm text-black/40">OR</span>
                </div>
              </div>

              {/* Google Login */}
              <button
                type="button"
                className="w-full py-4 rounded-xl font-medium border border-black/20 hover:border-black hover:bg-black/5 transition-all flex items-center justify-center gap-3"
              >
                <ChromeIcon className="w-5 h-5" />
                Continue with Google
              </button>
            </form>
          </div>

          {/* Sign Up Link */}
          <p className="text-center mt-8 text-black/60">
            Don't have an account?{' '}
            <Link to="/signup" className="text-black font-medium hover:underline transition-all">
              Sign Up
            </Link>
          </p>
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div className="hidden lg:flex w-1/2 bg-black items-center justify-center p-16 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-64 h-64 border border-white rounded-full"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 border border-white rounded-full"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] border border-white rounded-full"></div>
        </div>

        {/* Main Content */}
        <div className="relative z-10 max-w-lg">
          <div className="mb-12">
            <div className="inline-block px-4 py-2 bg-white/10 rounded-full text-white/60 text-xs font-medium mb-8">
              ELITE LEARNING PLATFORM
            </div>
            <h3 className="text-5xl font-bold text-white mb-6 leading-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
              Master AI with Personalized Learning
            </h3>
            <p className="text-white/60 text-lg leading-relaxed">
              Adaptive coursework powered by advanced AI algorithms. Your path to expertise, intelligently crafted.
            </p>
          </div>

          {/* Feature Cards */}
          <div className="space-y-4">
            <FeatureCard 
              icon={BrainIcon}
              title="AI-Powered Curriculum"
              description="Personalized learning paths that adapt to your pace"
            />
            <FeatureCard 
              icon={Code2Icon}
              title="Hands-On Projects"
              description="Build real-world applications from day one"
            />
            <FeatureCard 
              icon={ZapIcon}
              title="Instant Mentor Support"
              description="24/7 AI mentor assistance for your questions"
            />
          </div>

          {/* Floating Elements */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/5 rounded-2xl rotate-12 animate-float"></div>
          <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-white/5 rounded-2xl -rotate-12 animate-float-delayed"></div>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(12deg); }
          50% { transform: translateY(-20px) rotate(12deg); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0px) rotate(-12deg); }
          50% { transform: translateY(-15px) rotate(-12deg); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-delayed 8s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="flex items-start gap-4 bg-white/5 rounded-xl p-5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all group cursor-pointer">
    <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <h4 className="text-white font-semibold mb-1">{title}</h4>
      <p className="text-white/50 text-sm leading-relaxed">{description}</p>
    </div>
  </div>
);

export default LoginPage;