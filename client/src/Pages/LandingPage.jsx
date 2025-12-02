import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BrainIcon, Code2Icon, SparklesIcon, TargetIcon, ZapIcon, BookIcon, UsersIcon, TrophyIcon, 
  ArrowRightIcon, ChevronRightIcon, CheckIcon, PlayIcon, GithubIcon, LinkedinIcon, TwitterIcon,
  FileTextIcon, LightbulbIcon, RocketIcon, BarChart3Icon
} from '../components/UI/Icons';

const LandingPage = () => {
  const [scrolled, setScrolled] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "ML Engineer at Google",
      text: "AI CourseCrafter created a perfect learning roadmap for me. I went from beginner to landing my dream job in 6 months."
    },
    {
      name: "Marcus Rodriguez",
      role: "Senior Developer at Microsoft",
      text: "The personalized curriculum adapted to my pace. Best investment in my career development."
    },
    {
      name: "Emily Zhang",
      role: "Data Scientist at Netflix",
      text: "Finally, a platform that understands my learning style. The AI mentor feature is game-changing."
    }
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F2]">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white/80 backdrop-blur-lg border-b border-black/5' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 sm:py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-black rounded-lg flex items-center justify-center">
              <BrainIcon className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
              AI CourseCrafter
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <NavLink href="#home">Home</NavLink>
            <NavLink href="#how-it-works">How it Works</NavLink>
            <NavLink href="#features">Features</NavLink>
            <NavLink href="#pricing">Pricing</NavLink>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/signup')} className="hidden sm:block bg-black text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-medium hover:scale-105 active:scale-95 transition-transform text-sm sm:text-base">
              Sign Up
            </button>
            
            {/* Mobile Menu Button */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-black/5 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-black/5 px-4 py-4 space-y-3">
            <NavLink href="#home" mobile onClick={() => setMobileMenuOpen(false)}>Home</NavLink>
            <NavLink href="#how-it-works" mobile onClick={() => setMobileMenuOpen(false)}>How it Works</NavLink>
            <NavLink href="#features" mobile onClick={() => setMobileMenuOpen(false)}>Features</NavLink>
            <NavLink href="#pricing" mobile onClick={() => setMobileMenuOpen(false)}>Pricing</NavLink>
            <button onClick={() => navigate('/signup')} className="w-full bg-black text-white px-6 py-3 rounded-xl font-medium hover:scale-105 active:scale-95 transition-transform text-center">
              Sign Up
            </button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section id="home" className="pt-20 sm:pt-32 pb-16 sm:pb-24 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
            <div>
              <div className="inline-block px-3 sm:px-4 py-2 bg-black/5 rounded-full text-xs font-medium mb-6 sm:mb-8">
                AI-POWERED LEARNING PLATFORM
              </div>
              
              <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold mb-4 sm:mb-6 leading-tight tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
                Master Any Skill with AI-Generated Courses
              </h1>
              
              <p className="text-lg sm:text-xl text-black/60 mb-8 sm:mb-10 leading-relaxed">
                Personalized learning paths created by advanced AI. Adaptive curriculum that evolves with your progress. Your journey to expertise, intelligently crafted.
              </p>

              <div className="flex flex-col sm:flex-row flex-wrap gap-4">
                <button onClick={() => navigate('/signup')} className="bg-black text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-medium hover:scale-105 active:scale-95 transition-transform flex items-center justify-center gap-2 group">
                  Generate Your Course
                  <ArrowRightIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <button className="bg-white border-2 border-black/10 hover:border-black text-black px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-medium hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2">
                  <PlayIcon className="w-5 h-5" />
                  Watch Demo
                </button>
              </div>

              <div className="flex text-center flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 mt-8 sm:mt-12">
                <Stat value="10K+" label="Active Learners" />
                <Stat value="500+" label="Courses" />
                <Stat value="95%" label="Success Rate" />
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="relative">
              <div className="bg-white rounded-3xl p-12 border border-black/5 shadow-sm">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center">
                      <BrainIcon className="w-7 h-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="h-3 bg-black/10 rounded-full w-3/4 mb-2"></div>
                      <div className="h-3 bg-black/5 rounded-full w-1/2"></div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <CodeLine width="90%" />
                    <CodeLine width="75%" />
                    <CodeLine width="85%" />
                    <CodeLine width="70%" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <MiniCard icon={TargetIcon} label="Personalized" />
                    <MiniCard icon={ZapIcon} label="AI-Powered" />
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <div className="absolute -top-6 -right-6 w-24 h-24 bg-black/5 rounded-2xl rotate-12 animate-float"></div>
              <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-black/5 rounded-2xl -rotate-12 animate-float-delayed"></div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-2 bg-black/5 rounded-full text-xs font-medium mb-6">
              HOW IT WORKS
            </div>
            <h2 className="text-5xl font-bold mb-6 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
              Four Steps to Mastery
            </h2>
            <p className="text-xl text-black/60 max-w-2xl mx-auto">
              Our AI analyzes your goals and creates a personalized learning journey
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StepCard 
              number="01"
              icon={FileTextIcon}
              title="Tell Us Your Goals"
              description="Share what you want to learn and your current skill level"
            />
            <StepCard 
              number="02"
              icon={BrainIcon}
              title="AI Generates Course"
              description="Advanced algorithms create your personalized curriculum"
            />
            <StepCard 
              number="03"
              icon={LightbulbIcon}
              title="Learn & Practice"
              description="Follow your adaptive roadmap with hands-on projects"
            />
            <StepCard 
              number="04"
              icon={TrophyIcon}
              title="Achieve Mastery"
              description="Complete capstone projects and earn certifications"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-2 bg-black/5 rounded-full text-xs font-medium mb-6">
              FEATURES
            </div>
            <h2 className="text-5xl font-bold mb-6 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
              Everything You Need to Succeed
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard 
              icon={TargetIcon}
              title="Personalized Learning Paths"
              description="AI-generated curricula tailored to your goals, pace, and learning style"
            />
            <FeatureCard 
              icon={BrainIcon}
              title="AI Mentor Support"
              description="24/7 intelligent assistance to answer questions and guide your journey"
            />
            <FeatureCard 
              icon={Code2Icon}
              title="Hands-On Projects"
              description="Build real-world applications and portfolio-worthy projects"
            />
            <FeatureCard 
              icon={BarChart3Icon}
              title="Progress Tracking"
              description="Detailed analytics and insights into your learning progress"
            />
            <FeatureCard 
              icon={UsersIcon}
              title="Community Access"
              description="Connect with peers, mentors, and industry professionals"
            />
            <FeatureCard 
              icon={ZapIcon}
              title="Adaptive Difficulty"
              description="Content adjusts dynamically based on your performance"
            />
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-24 px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-2 bg-black/5 rounded-full text-xs font-medium mb-6">
              TECH STACK SUPPORTED
            </div>
            <h2 className="text-4xl font-bold mb-6 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
              Learn Industry-Leading Technologies
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
            <TechLogo name="React" />
            <TechLogo name="Node.js" />
            <TechLogo name="Python" />
            <TechLogo name="TensorFlow" />
            <TechLogo name="AWS" />
            <TechLogo name="Docker" />
            <TechLogo name="PostgreSQL" />
            <TechLogo name="MongoDB" />
            <TechLogo name="TypeScript" />
            <TechLogo name="Next.js" />
            <TechLogo name="GraphQL" />
            <TechLogo name="Kubernetes" />
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-block px-4 py-2 bg-black/5 rounded-full text-xs font-medium mb-6">
              TESTIMONIALS
            </div>
            <h2 className="text-5xl font-bold mb-6 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
              Loved by Learners Worldwide
            </h2>
          </div>

          <div className="bg-white rounded-3xl p-12 border border-black/5 shadow-sm">
            <div className="flex gap-1 mb-8 justify-center">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="text-3xl">★</div>
              ))}
            </div>

            <p className="text-2xl text-center mb-8 leading-relaxed text-black/80">
              "{testimonials[currentTestimonial].text}"
            </p>

            <div className="text-center mb-8">
              <div className="font-bold text-lg mb-1">{testimonials[currentTestimonial].name}</div>
              <div className="text-black/60">{testimonials[currentTestimonial].role}</div>
            </div>

            <div className="flex justify-center gap-2">
              {testimonials.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentTestimonial(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    idx === currentTestimonial ? 'bg-black w-8' : 'bg-black/20'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 px-8 bg-black text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-5xl lg:text-6xl font-bold mb-6 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
            Start Learning Smarter Today
          </h2>
          <p className="text-xl text-white/60 mb-10 leading-relaxed">
            Join thousands of learners who've transformed their careers with AI-powered education
          </p>
          <button onClick={() => navigate('/signup')} className="bg-white text-black px-10 py-5 rounded-xl font-medium text-lg hover:scale-105 active:scale-95 transition-transform inline-flex items-center gap-3 group">
            Generate Your Course Now
            <ArrowRightIcon className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white py-16 px-8 border-t border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-black rounded-lg flex items-center justify-center">
                  <BrainIcon className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold">AI CourseCrafter</span>
              </div>
              <p className="text-black/60 text-sm leading-relaxed">
                Personalized AI-powered learning for the next generation of tech professionals
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-4">Product</h4>
              <FooterLink>Features</FooterLink>
              <FooterLink>Pricing</FooterLink>
              <FooterLink>Testimonials</FooterLink>
              <FooterLink>FAQ</FooterLink>
            </div>

            <div>
              <h4 className="font-bold mb-4">Company</h4>
              <FooterLink>About</FooterLink>
              <FooterLink>Blog</FooterLink>
              <FooterLink>Careers</FooterLink>
              <FooterLink>Contact</FooterLink>
            </div>

            <div>
              <h4 className="font-bold mb-4">Legal</h4>
              <FooterLink>Privacy Policy</FooterLink>
              <FooterLink>Terms of Service</FooterLink>
              <FooterLink>Cookie Policy</FooterLink>
            </div>
          </div>

          <div className="pt-8 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-black/60 text-sm">
              © 2024 AI CourseCrafter. All rights reserved.
            </p>
            <div className="flex gap-4">
              <SocialIcon icon={TwitterIcon} />
              <SocialIcon icon={LinkedinIcon} />
              <SocialIcon icon={GithubIcon} />
            </div>
          </div>
        </div>
      </footer>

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

const NavLink = ({ href, children, mobile, onClick }) => (
  <a 
    href={href} 
    onClick={onClick}
    className={`${mobile ? 'block py-2' : ''} text-black/70 hover:text-black font-medium transition-colors`}
  >
    {children}
  </a>
);

const Stat = ({ value, label }) => (
  <div>
    <div className="text-3xl font-bold mb-1">{value}</div>
    <div className="text-sm text-black/60">{label}</div>
  </div>
);

const CodeLine = ({ width }) => (
  <div className="h-2 bg-black/10 rounded-full" style={{ width }}></div>
);

const MiniCard = ({ icon: Icon, label }) => (
  <div className="bg-[#F7F7F2] rounded-xl p-4 flex items-center gap-3">
    <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
      <Icon className="w-5 h-5 text-white" />
    </div>
    <span className="text-sm font-medium">{label}</span>
  </div>
);

const StepCard = ({ number, icon: Icon, title, description }) => (
  <div className="bg-[#F7F7F2] rounded-2xl p-8 border border-black/5 hover:border-black/20 transition-all group cursor-pointer">
    <div className="text-5xl font-bold text-black/10 mb-4">{number}</div>
    <div className="w-14 h-14 bg-black rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
      <Icon className="w-7 h-7 text-white" />
    </div>
    <h3 className="text-xl font-bold mb-3">{title}</h3>
    <p className="text-black/60 leading-relaxed">{description}</p>
  </div>
);

const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="bg-white rounded-2xl p-8 border border-black/5 hover:border-black/20 transition-all group cursor-pointer">
    <div className="w-14 h-14 bg-black/5 rounded-xl flex items-center justify-center mb-6 group-hover:bg-black group-hover:scale-110 transition-all">
      <Icon className="w-7 h-7 group-hover:text-white transition-colors" />
    </div>
    <h3 className="text-xl font-bold mb-3">{title}</h3>
    <p className="text-black/60 leading-relaxed">{description}</p>
  </div>
);

const TechLogo = ({ name }) => (
  <div className="flex items-center justify-center p-6 bg-[#F7F7F2] rounded-xl border border-black/5 hover:border-black/20 hover:scale-105 transition-all cursor-pointer">
    <span className="font-semibold text-sm">{name}</span>
  </div>
);

const FooterLink = ({ children }) => (
  <a href="#" className="block text-black/60 hover:text-black text-sm mb-3 transition-colors">
    {children}
  </a>
);

const SocialIcon = ({ icon: Icon }) => (
  <button className="w-10 h-10 bg-black/5 hover:bg-black rounded-lg flex items-center justify-center group transition-all">
    <Icon className="w-5 h-5 group-hover:text-white transition-colors" />
  </button>
);

export default LandingPage;