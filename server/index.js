require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5001;
const path = require('path');

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
    origin: [
        process.env.CORS_ORIGIN || 'http://localhost:5174', 
        'http://localhost:5173',
        'https://ai-coursecrafter.onrender.com',
        'https://ai-course-crafter-ap41.vercel.app',
        process.env.FRONTEND_URL
    ].filter(Boolean),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
    optionsSuccessStatus: 200
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Handle preflight requests explicitly
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.sendStatus(200);
});

// Add request logging and error handling middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, req.body ? `Body: ${JSON.stringify(req.body, null, 2)}` : '');
  next();
});

// Error handling middleware for JSON parsing
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    console.error('JSON Parse Error:', {
      error: error.message,
      body: error.body,
      url: req.url,
      method: req.method,
      headers: req.headers
    });
    return res.status(400).json({ 
      success: false,
      error: 'Invalid JSON format in request body' 
    });
  }
  next();
});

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

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
    // Serve static files from the React app build directory
    app.use(express.static(path.join(__dirname, '../client/dist')));
    
    // Handle React routing, return all requests to React app
    app.get('*', (req, res) => {
        res.sendFile(path.join(__dirname, '../client/dist/index.html'));
    });
} else {
    // 404 handler for development
    app.use('*', (req, res) => {
        res.status(404).json({
            success: false,
            error: 'Route not found'
        });
    });
}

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
app.listen(PORT, () => {
    console.log(`🚀 AI CourseCrafter API is running on port ${PORT}`);
    console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`🌐 CORS enabled for: ${process.env.CORS_ORIGIN || 'http://localhost:5174'}`);
});