import axios from 'axios';

// API base configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 
  (import.meta.env.PROD ? '/api' : 'http://localhost:5001/api');

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API service functions
export const apiService = {
  // Authentication
  auth: {
    register: async (userData) => {
      const response = await api.post('/auth/register', userData);
      return response.data;
    },
    
    login: async (credentials) => {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    },
    
    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    
    getProfile: async () => {
      const response = await api.get('/auth/profile');
      return response.data;
    },
    
    updateProfile: async (userData) => {
      const response = await api.put('/auth/profile', userData);
      return response.data;
    },
  },

  // Courses
  courses: {
    generate: async (courseData) => {
      const response = await api.post('/generate-course', courseData);
      return response.data;
    },
    
    getAll: async () => {
      const response = await api.get('/courses');
      return response.data;
    },
    
    getById: async (courseId) => {
      const response = await api.get(`/courses/${courseId}`);
      return response.data;
    },
    
    save: async (courseData) => {
      const response = await api.post('/courses', courseData);
      return response.data;
    },

    generateWithAI: async (courseData) => {
      // Create a custom axios instance with longer timeout for AI generation
      const aiApi = axios.create({
        baseURL: API_BASE_URL,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        timeout: 120000, // 2 minutes for AI generation
      });
      
      const response = await aiApi.post('/courses/generate', courseData);
      return response.data;
    },
    
    update: async (courseId, updateData) => {
      const response = await api.put(`/courses/${courseId}`, updateData);
      return response.data;
    },
    
    delete: async (courseId) => {
      const response = await api.delete(`/courses/${courseId}`);
      return response.data;
    },
    
    updateProgress: async (courseId, progressData) => {
      const response = await api.put(`/courses/${courseId}/progress`, progressData);
      return response.data;
    },

    getLesson: async (courseId, weekIndex, lessonIndex) => {
      const response = await api.get(`/courses/${courseId}/weeks/${weekIndex}/lessons/${lessonIndex}`);
      return response.data;
    },

    generateStudyPlan: async (courseId, planData) => {
      const response = await api.post(`/courses/${courseId}/study-plan`, planData);
      return response.data;
    }
  },

  // User progress and stats
  user: {
    getDashboard: async () => {
      const response = await api.get('/user/dashboard');
      return response.data;
    },
    
    getStats: async () => {
      const response = await api.get('/user/stats');
      return response.data;
    },
    
    getProgress: async () => {
      const response = await api.get('/user/progress');
      return response.data;
    },
    
    updateSettings: async (settings) => {
      const response = await api.put('/user/settings', settings);
      return response.data;
    },

    // Chat with AI mentor
    chatWithMentor: async (message, conversationHistory) => {
      const response = await api.post('/user/mentor-chat', { message, conversationHistory });
      return response.data;
    },

    getChatHistory: async () => {
      const response = await api.get('/user/chat-history');
      return response.data;
    },
  },

  // Health check
  health: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

// Error handling utility
export const handleApiError = (error) => {
  if (error.response) {
    // Server responded with error status
    return {
      message: error.response.data?.message || error.response.data?.error || 'An error occurred',
      status: error.response.status,
      details: error.response.data,
    };
  } else if (error.request) {
    // Request made but no response received
    return {
      message: 'Network error - please check your connection',
      status: null,
      details: error.request,
    };
  } else {
    // Something else happened
    return {
      message: error.message || 'An unexpected error occurred',
      status: null,
      details: error,
    };
  }
};

// Token management utilities
export const tokenService = {
  getToken: () => localStorage.getItem('token'),
  setToken: (token) => localStorage.setItem('token', token),
  removeToken: () => localStorage.removeItem('token'),
  isTokenValid: () => {
    const token = localStorage.getItem('token');
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp > Date.now() / 1000;
    } catch (error) {
      return false;
    }
  },
};

// User data utilities
export const userService = {
  getUser: () => {
    const userData = localStorage.getItem('user');
    return userData ? JSON.parse(userData) : null;
  },
  setUser: (user) => localStorage.setItem('user', JSON.stringify(user)),
  removeUser: () => localStorage.removeItem('user'),
};

export default api;