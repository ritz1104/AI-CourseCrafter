import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import { 
  UserIcon, 
  MailIcon, 
  LockIcon, 
  CheckIcon, 
  ArrowRightIcon, 
  BrainIcon, 
  SparklesIcon, 
  TargetIcon, 
  TrophyIcon, 
  UsersIcon 
} from '../components/UI/Icons';

const SignupPage = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [focusedField, setFocusedField] = useState(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errors, setErrors] = useState('');
  
  const { register, isLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(''); // Clear errors when user types
  };

  const validateForm = () => {
    if (!formData.fullName || !formData.email || !formData.password || !formData.confirmPassword) {
      return 'Please fill in all fields';
    }
    
    if (formData.password !== formData.confirmPassword) {
      return 'Passwords do not match';
    }
    
    if (formData.password.length < 6) {
      return 'Password must be at least 6 characters long';
    }
    
    if (!agreedToTerms) {
      return 'Please agree to the Terms & Conditions';
    }
    
    return null;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setErrors('');
    
    const validationError = validateForm();
    if (validationError) {
      setErrors(validationError);
      return;
    }

    try {
      // Split full name into first and last name
      const nameParts = formData.fullName.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      const result = await register({
        firstName,
        lastName,
        email: formData.email,
        password: formData.password
      });
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        setErrors(result.error);
      }
    } catch (error) {
      setErrors('An error occurred during registration');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F2] flex">
      {/* Left Side - Signup Form */}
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
              Create your account
            </h2>
            <p className="text-black/60 text-base sm:text-lg">
              Start your personalized learning journey today
            </p>
          </div>

          {/* Signup Card */}
          <div className="bg-white rounded-2xl p-4 sm:p-6 lg:p-8 border border-black/5 shadow-sm">
            <form onSubmit={handleSignup} className="space-y-4 sm:space-y-5">
              {/* Error Message */}
              {errors && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-3 sm:px-4 py-3 rounded-lg text-sm">
                  {errors}
                </div>
              )}
              
              {/* Full Name Field */}
              <div>
                <label className="block text-sm font-medium mb-3 text-black/70">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/30" />
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    onFocus={() => setFocusedField('fullName')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Alex Johnson"
                    className={`w-full pl-12 pr-4 py-4 bg-[#F7F7F2] border ${
                      focusedField === 'fullName' ? 'border-black' : 'border-black/10'
                    } rounded-xl outline-none transition-all placeholder-black/30`}
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium mb-3 text-black/70">
                  Email Address
                </label>
                <div className="relative">
                  <MailIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/30" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="alex@example.com"
                    className={`w-full pl-12 pr-4 py-4 bg-[#F7F7F2] border ${
                      focusedField === 'email' ? 'border-black' : 'border-black/10'
                    } rounded-xl outline-none transition-all placeholder-black/30`}
                  />
                </div>
              </div>

              {/* Create Password Field */}
              <div>
                <label className="block text-sm font-medium mb-3 text-black/70">
                  Create Password
                </label>
                <div className="relative">
                  <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/30" />
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleInputChange('password', e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="••••••••"
                    className={`w-full pl-12 pr-4 py-4 bg-[#F7F7F2] border ${
                      focusedField === 'password' ? 'border-black' : 'border-black/10'
                    } rounded-xl outline-none transition-all placeholder-black/30`}
                  />
                </div>
              </div>

              {/* Confirm Password Field */}
              <div>
                <label className="block text-sm font-medium mb-3 text-black/70">
                  Confirm Password
                </label>
                <div className="relative">
                  <LockIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black/30" />
                  <input
                    type="password"
                    value={formData.confirmPassword}
                    onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                    onFocus={() => setFocusedField('confirmPassword')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="••••••••"
                    className={`w-full pl-12 pr-4 py-4 bg-[#F7F7F2] border ${
                      focusedField === 'confirmPassword' ? 'border-black' : 'border-black/10'
                    } rounded-xl outline-none transition-all placeholder-black/30`}
                  />
                </div>
              </div>

              {/* Terms & Conditions Checkbox */}
              <div className="pt-2">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setAgreedToTerms(!agreedToTerms);
                    }}
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                      agreedToTerms
                        ? 'bg-black border-black'
                        : 'border-black/20 group-hover:border-black/40'
                    }`}
                  >
                    {agreedToTerms && <CheckIcon className="w-3 h-3 text-white" />}
                  </div>
                  <span className="text-sm text-black/70 leading-relaxed">
                    I agree to the{' '}
                    <button 
                      type="button"
                      className="text-black font-medium hover:underline"
                    >
                      Terms & Conditions
                    </button>
                    {' '}and{' '}
                    <button 
                      type="button"
                      className="text-black font-medium hover:underline"
                    >
                      Privacy Policy
                    </button>
                  </span>
                </label>
              </div>

              {/* Create Account Button */}
              <button
                type="submit"
                disabled={!agreedToTerms || isLoading}
                className={`w-full py-4 rounded-xl font-medium flex items-center justify-center gap-2 group transition-all ${
                  (!agreedToTerms || isLoading)
                    ? 'bg-black/20 text-black/40 cursor-not-allowed'
                    : 'bg-black text-white hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {isLoading ? 'Creating Account...' : 'Create Account'}
                {!isLoading && (
                  <ArrowRightIcon className={`w-5 h-5 transition-transform ${(!agreedToTerms || isLoading) ? '' : 'group-hover:translate-x-1'}`} />
                )}
              </button>
            </form>
          </div>

          {/* Login Link */}
          <p className="text-center mt-8 text-black/60">
            Already have an account?{' '}
            <Link to="/login" className="text-black font-medium hover:underline transition-all">
              Login
            </Link>
          </p>
        </div>
      </div>

      {/* Right Side - Illustration */}
      <div className="hidden lg:flex w-1/2 bg-black items-center justify-center p-16 relative overflow-hidden">
        {/* Animated Background Grid */}
        <div className="absolute inset-0 opacity-5">
          <div className="grid grid-cols-8 grid-rows-8 h-full w-full">
            {[...Array(64)].map((_, i) => (
              <div key={i} className="border border-white"></div>
            ))}
          </div>
        </div>

        {/* Floating Orbs */}
        <div className="absolute top-20 right-20 w-40 h-40 bg-white/5 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-32 left-32 w-56 h-56 bg-white/5 rounded-full blur-3xl animate-pulse-slower"></div>

        {/* Main Content */}
        <div className="relative z-10 max-w-lg">
          <div className="mb-12">
            <div className="inline-block px-4 py-2 bg-white/10 rounded-full text-white/60 text-xs font-medium mb-8">
              JOIN 10,000+ LEARNERS
            </div>
            <h3 className="text-5xl font-bold text-white mb-6 leading-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
              Your Future Starts Here
            </h3>
            <p className="text-white/60 text-lg leading-relaxed">
              Join thousands of ambitious learners mastering cutting edge skills through AI powered education.
            </p>
          </div>

          {/* Stats Cards */}
          <div className="space-y-4 mb-12">
            <StatCard 
              icon={UsersIcon}
              value="10,000+"
              label="Active Learners"
            />
            <StatCard 
              icon={TrophyIcon}
              value="500+"
              label="Expert-Led Courses"
            />
            <StatCard 
              icon={TargetIcon}
              value="95%"
              label="Completion Rate"
            />
          </div>

          {/* Testimonial */}
          <div className="bg-white/5 rounded-2xl p-6 backdrop-blur-sm border border-white/10">
            <div className="flex gap-1 mb-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-5 h-5 text-white">★</div>
              ))}
            </div>
            <p className="text-white/80 mb-4 leading-relaxed">
              "AI CourseCrafter transformed my career. The personalized learning path helped me land my dream job in just 6 months."
            </p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <UserIcon className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="text-white font-medium text-sm">Sarah Chen</div>
                <div className="text-white/50 text-xs">ML Engineer at Google</div>
              </div>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="absolute -top-8 -left-8 w-32 h-32 border-2 border-white/10 rounded-2xl rotate-12 animate-float"></div>
          <div className="absolute -bottom-8 -right-8 w-24 h-24 border-2 border-white/10 rounded-2xl -rotate-12 animate-float-delayed"></div>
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
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.05; }
          50% { opacity: 0.1; }
        }
        @keyframes pulse-slower {
          0%, 100% { opacity: 0.05; }
          50% { opacity: 0.08; }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-float-delayed {
          animation: float-delayed 8s ease-in-out infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 8s ease-in-out infinite;
        }
        .animate-pulse-slower {
          animation: pulse-slower 10s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

const StatCard = ({ icon: Icon, value, label }) => (
  <div className="flex items-center gap-4 bg-white/5 rounded-xl p-5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all group cursor-pointer">
    <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
      <Icon className="w-6 h-6 text-white" />
    </div>
    <div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-white/50 text-sm">{label}</div>
    </div>
  </div>
);

export default SignupPage;