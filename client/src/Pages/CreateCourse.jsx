import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import AuthContext from '../context/AuthContext';
import { apiService } from '../services/api';

const CreateCourse = () => {
  const { darkMode } = useTheme();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [courseData, setCourseData] = useState({
    title: '',
    description: '',
    duration: '',
    level: 'beginner',
    techStack: '',
    dailyTimeCommitment: '30'
  });
  
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProgress, setAiProgress] = useState('');
  const [errors, setErrors] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [generationMethod, setGenerationMethod] = useState('manual'); // 'manual' or 'ai'

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCourseData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear errors when user starts typing
    if (errors) setErrors('');
  };

  const validateForm = () => {
    if (!courseData.title.trim()) {
      return 'Course title is required';
    }
    if (!courseData.description.trim()) {
      return 'Course description is required';
    }
    if (!courseData.duration || courseData.duration < 1 || courseData.duration > 52) {
      return 'Duration must be between 1 and 52 weeks';
    }
    if (!courseData.dailyTimeCommitment || courseData.dailyTimeCommitment < 15 || courseData.dailyTimeCommitment > 480) {
      return 'Daily time commitment must be between 15 and 480 minutes';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors('');
    
    const validationError = validateForm();
    if (validationError) {
      setErrors(validationError);
      return;
    }

    try {
      setLoading(true);
      
      // Format data for the API
      const coursePayload = {
        title: courseData.title.trim(),
        description: courseData.description.trim(),
        skillLevel: courseData.level,
        duration: parseInt(courseData.duration),
        dailyTime: parseInt(courseData.dailyTimeCommitment),
        techStack: courseData.techStack ? courseData.techStack.split(',').map(tech => tech.trim()).filter(tech => tech) : [],
        goal: courseData.title.trim() // Use title as goal for now
      };
      
      const response = await apiService.courses.save(coursePayload);
      console.log('Manual Creation Response:', response);
      
      if (response.success) {
        // Navigate to the new course
        navigate(`/courses/${response.data._id || response.data.id}`, {
          state: { message: 'Course created successfully!' }
        });
      } else {
        setErrors(response.error || 'Failed to create course');
      }
    } catch (error) {
      console.error('Course creation error:', error);
      setErrors('An error occurred while creating the course. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateWithAI = async (e) => {
    e.preventDefault();
    setErrors('');
    setSuccessMessage('');
    
    const validationError = validateForm();
    if (validationError) {
      setErrors(validationError);
      return;
    }

    try {
      setAiLoading(true);
      setAiProgress('Initializing AI course generation...');
      
      // Format data for AI generation
      const coursePayload = {
        title: courseData.title.trim(),
        description: courseData.description.trim(),
        skillLevel: courseData.level,
        duration: parseInt(courseData.duration),
        dailyTime: parseInt(courseData.dailyTimeCommitment),
        techStack: courseData.techStack ? courseData.techStack.split(',').map(tech => tech.trim()).filter(tech => tech) : [],
        goal: courseData.description.trim() || courseData.title.trim()
      };
      
      // Simulate progress updates
      setTimeout(() => setAiProgress('Analyzing course requirements...'), 1000);
      setTimeout(() => setAiProgress('Generating course structure...'), 3000);
      setTimeout(() => setAiProgress('Creating lessons and content...'), 6000);
      setTimeout(() => setAiProgress('Finalizing course details...'), 9000);
      
      const response = await apiService.courses.generateWithAI(coursePayload);
      console.log('AI Generation Response:', response);
      
      if (response.success) {
        setAiProgress('Course generated successfully!');
        setSuccessMessage('🎉 AI-powered course generated successfully! Redirecting...');
        
        // Short delay to show success message
        setTimeout(() => {
          navigate(`/courses/${response.data._id || response.data.id}`, {
            state: { message: 'AI-powered course generated successfully!', method: 'ai' }
          });
        }, 2000);
      } else {
        setErrors(response.error || 'Failed to generate course with AI');
      }
    } catch (error) {
      console.error('AI course generation error:', error);
      
      if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
        setErrors('Course generation is taking longer than expected. This might be due to high demand. Please try again in a few moments.');
      } else if (error.response?.status === 500) {
        setErrors('Server error during AI generation. Our team has been notified. Please try manual creation or try again later.');
      } else if (error.response?.status === 429) {
        setErrors('Too many AI generation requests. Please wait a moment and try again.');
      } else {
        setErrors('AI generation encountered an issue. Please check your connection and try again, or use manual creation.');
      }
    } finally {
      setAiLoading(false);
      setAiProgress('');
    }
  };

  const handleSaveAsDraft = async () => {
    // For now, just save the data to localStorage as a draft
    const draftData = {
      ...courseData,
      createdAt: new Date().toISOString(),
      userId: user?.id
    };
    
    const existingDrafts = JSON.parse(localStorage.getItem('courseDrafts') || '[]');
    const updatedDrafts = [...existingDrafts, draftData];
    localStorage.setItem('courseDrafts', JSON.stringify(updatedDrafts));
    
    // Show success message or navigate
    navigate('/dashboard', {
      state: { message: 'Course saved as draft!' }
    });
  };

  return (
    <div className="p-4 sm:p-6 lg:p-12 max-w-4xl mx-auto">
      <div className={`inline-block px-3 sm:px-4 py-1 rounded-full text-xs font-medium mb-4 sm:mb-6 ${darkMode ? 'bg-zinc-900 text-zinc-400' : 'bg-black/5 text-black/60'}`}>
        COURSE CREATOR
      </div>
      <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-8 sm:mb-12 tracking-tight" style={{fontFamily: 'system-ui, -apple-system'}}>
        Create New Course
      </h1>

      <div className={`${darkMode ? 'bg-zinc-950' : 'bg-white'} rounded-2xl p-4 sm:p-6 lg:p-10 border ${darkMode ? 'border-zinc-900' : 'border-black/5'}`}>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Success Message */}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
              <span className="text-lg">✅</span>
              {successMessage}
            </div>
          )}
          
          {/* Error Message */}
          {errors && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
              {errors}
            </div>
          )}
          
          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
              Course Title *
            </label>
            <input
              type="text"
              name="title"
              value={courseData.title}
              onChange={handleInputChange}
              placeholder="e.g., Advanced React Development"
              required
              className={`w-full px-4 py-3 rounded-lg ${darkMode ? 'bg-zinc-900 text-white placeholder-zinc-600 border-zinc-800' : 'bg-black/5 text-black placeholder-black/40 border-black/10'} border outline-none focus:border-black dark:focus:border-white transition-colors`}
            />
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
              Description *
            </label>
            <textarea
              name="description"
              value={courseData.description}
              onChange={handleInputChange}
              placeholder="Describe what students will learn and achieve"
              rows={4}
              required
              className={`w-full px-4 py-3 rounded-lg ${darkMode ? 'bg-zinc-900 text-white placeholder-zinc-600 border-zinc-800' : 'bg-black/5 text-black placeholder-black/40 border-black/10'} border outline-none focus:border-black dark:focus:border-white transition-colors resize-none`}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                Duration (weeks) *
              </label>
              <input
                type="number"
                name="duration"
                value={courseData.duration}
                onChange={handleInputChange}
                placeholder="8"
                min="1"
                max="52"
                required
                className={`w-full px-4 py-3 rounded-lg ${darkMode ? 'bg-zinc-900 text-white placeholder-zinc-600 border-zinc-800' : 'bg-black/5 text-black placeholder-black/40 border-black/10'} border outline-none focus:border-black dark:focus:border-white transition-colors`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                Level *
              </label>
              <select
                name="level"
                value={courseData.level}
                onChange={handleInputChange}
                className={`w-full px-4 py-3 rounded-lg ${darkMode ? 'bg-zinc-900 text-white border-zinc-800' : 'bg-black/5 text-black border-black/10'} border outline-none focus:border-black dark:focus:border-white transition-colors`}
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            
            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
                Daily Time (minutes) *
              </label>
              <input
                type="number"
                name="dailyTimeCommitment"
                value={courseData.dailyTimeCommitment}
                onChange={handleInputChange}
                placeholder="30"
                min="15"
                max="480"
                required
                className={`w-full px-4 py-3 rounded-lg ${darkMode ? 'bg-zinc-900 text-white placeholder-zinc-600 border-zinc-800' : 'bg-black/5 text-black placeholder-black/40 border-black/10'} border outline-none focus:border-black dark:focus:border-white transition-colors`}
              />
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-zinc-400' : 'text-black/60'}`}>
              Tech Stack (optional)
            </label>
            <input
              type="text"
              name="techStack"
              value={courseData.techStack}
              onChange={handleInputChange}
              placeholder="React, Node.js, MongoDB (comma-separated)"
              className={`w-full px-4 py-3 rounded-lg ${darkMode ? 'bg-zinc-900 text-white placeholder-zinc-600 border-zinc-800' : 'bg-black/5 text-black placeholder-black/40 border-black/10'} border outline-none focus:border-black dark:focus:border-white transition-colors`}
            />
            <p className={`text-xs mt-1 ${darkMode ? 'text-zinc-500' : 'text-black/50'}`}>
              Separate technologies with commas
            </p>
          </div>

          <div className="space-y-4 pt-6">
            {/* Generation Method Toggle */}
            <div className={`flex gap-2 p-1 rounded-lg ${darkMode ? 'bg-zinc-900' : 'bg-black/5'}`}>
              <button
                type="button"
                onClick={() => setGenerationMethod('manual')}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                  generationMethod === 'manual'
                    ? darkMode
                      ? 'bg-white text-black'
                      : 'bg-black text-white'
                    : darkMode
                      ? 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                      : 'text-black/60 hover:text-black hover:bg-black/10'
                }`}
              >
                Manual Creation
              </button>
              <button
                type="button"
                onClick={() => setGenerationMethod('ai')}
                className={`flex-1 py-2 px-4 rounded-md font-medium transition-colors ${
                  generationMethod === 'ai'
                    ? darkMode
                      ? 'bg-white text-black'
                      : 'bg-black text-white'
                    : darkMode
                      ? 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                      : 'text-black/60 hover:text-black hover:bg-black/10'
                }`}
              >
                 AI Generation
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={handleSaveAsDraft}
                disabled={loading || aiLoading}
                className={`px-6 py-3 rounded-lg font-medium transition-colors border ${
                  (loading || aiLoading) 
                    ? 'opacity-50 cursor-not-allowed'
                    : darkMode 
                      ? 'bg-zinc-950 text-white border-zinc-800 hover:bg-zinc-900' 
                      : 'bg-white text-black border-black/10 hover:bg-black/5'
                }`}
              >
                Save as Draft
              </button>
              
              {generationMethod === 'manual' ? (
                <button
                  type="submit"
                  disabled={loading || aiLoading}
                  className={`px-8 py-3 rounded-lg font-medium transition-transform flex items-center gap-2 ${
                    (loading || aiLoading)
                      ? 'bg-black/50 text-white cursor-not-allowed'
                      : 'bg-black text-white dark:bg-white dark:text-black hover:scale-105'
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Creating...
                    </>
                  ) : (
                    'Create Course'
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleGenerateWithAI}
                  disabled={loading || aiLoading}
                  className={`px-8 py-3 rounded-lg font-medium transition-transform flex items-center gap-2 ${
                    (loading || aiLoading)
                      ? 'opacity-50 cursor-not-allowed'
                      : darkMode
                        ? 'bg-white text-black hover:scale-105'
                        : 'bg-black text-white hover:scale-105'
                  }`}
                >
                  {aiLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span className="min-w-0">
                        {aiProgress || 'AI Generating...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-xl">✨</span>
                      Generate with AI
                    </>
                  )}
                </button>
              )}
            </div>

            {/* AI Generation Info */}
            {generationMethod === 'ai' && (
              <div className={`border rounded-lg p-4 mt-4 ${
                darkMode 
                  ? 'bg-zinc-950 border-zinc-800' 
                  : 'bg-white border-black/10'
              }`}>
                <h3 className={`font-semibold mb-2 ${
                  darkMode ? 'text-white' : 'text-black'
                }`}>
                   AI-Powered Course Generation
                </h3>
                <p className={`text-sm mb-3 ${
                  darkMode ? 'text-zinc-400' : 'text-black/60'
                }`}>
                  Our AI will create a comprehensive course structure with detailed lessons, projects, and resources 
                  tailored to your specifications. This includes weekly breakdowns, hands-on exercises, and curated learning materials.
                </p>
                {aiLoading && (
                  <div className={`rounded-md p-3 border ${
                    darkMode 
                      ? 'bg-zinc-900 border-zinc-800' 
                      : 'bg-black/5 border-black/10'
                  }`}>
                    <div className="flex items-center gap-3 text-sm">
                      <div className={`w-4 h-4 border-2 border-t-transparent rounded-full animate-spin ${
                        darkMode ? 'border-white' : 'border-black'
                      }`}></div>
                      <span className={`font-medium ${
                        darkMode ? 'text-white' : 'text-black'
                      }`}>
                        {aiProgress || 'Generating your course...'}
                      </span>
                    </div>
                    <div className={`mt-2 text-xs ${
                      darkMode ? 'text-zinc-400' : 'text-black/60'
                    }`}>
                      This typically takes 30-90 seconds. Please be patient while our AI crafts your personalized course.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCourse;