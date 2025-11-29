require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5001;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
    origin: process.env.NODE_ENV === 'production' 
        ? [process.env.CORS_ORIGIN, process.env.CLIENT_URL, 'https://ai-coursecrafter-client.onrender.com']
        : ['http://localhost:5173', 'http://localhost:5174'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Import routes
const authRoutes = require('./routes/auth');
const courseRoutes = require('./routes/courses');
const userRoutes = require('./routes/user');

// Import course generator for legacy support
const { generateCourse } = require('./courseGenerator');
const { optionalAuth } = require('./middleware/auth');

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/user', userRoutes);

// Legacy course generation endpoint (for backward compatibility)
app.post('/api/generate-course', optionalAuth, async (req, res) => {
  try {
    const { goal, skillLevel, duration, dailyTime, techStack } = req.body;
    
    // Validate required fields
    if (!goal || !skillLevel || !duration || !dailyTime) {
      return res.status(400).json({ 
        success: false,
        error: 'Missing required fields: goal, skillLevel, duration, dailyTime' 
      });
    }
    
    const course = await generateCourse({
      goal,
      skillLevel,
      duration,
      dailyTime,
      techStack: techStack || []
    });
    
    // Save to user's course history if authenticated
    if (req.user && mongoose.connection.readyState === 1) {
      try {
        await req.user.addCourse(course);
      } catch (dbError) {
        console.log('Could not save course to user history:', dbError.message);
        // Continue without saving to history
      }
    }
    
    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Course generation error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to generate course' 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'AI CourseCrafter API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        success: false,
        error: 'Route not found'
    });
});

// Global error handler
app.use((error, req, res, next) => {
    console.error('Server Error:', error);
    res.status(500).json({
        success: false,
        error: process.env.NODE_ENV === 'production' 
            ? 'Internal server error' 
            : error.message
    });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 AI CourseCrafter API is running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 CORS enabled for: ${process.env.NODE_ENV === 'production' ? 'production origins' : 'localhost'}`);
    console.log(`💾 Database: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Development Mode'}`);
});