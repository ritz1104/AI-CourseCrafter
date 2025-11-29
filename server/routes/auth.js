const express = require('express');
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Register user
router.post('/register', [
  body('firstName')
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ min: 1, max: 50 })
    .withMessage('First name must be between 1 and 50 characters'),
  body('lastName')
    .optional()
    .isLength({ max: 50 })
    .withMessage('Last name must be less than 50 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { firstName, lastName, email, password } = req.body;
    
    // Create username from firstName + random number
    const username = `${firstName.toLowerCase()}${Math.floor(Math.random() * 1000)}`;

    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      console.log('Database not connected, using development mode for registration');
      
      // Generate a mock token for development
      const mockToken = jwt.sign({ 
        userId: 'dev-user-id',
        username,
        email 
      }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });

      return res.status(201).json({
        message: 'User registered successfully (development mode)',
        token: mockToken,
        user: {
          id: 'dev-user-id',
          username,
          email,
          firstName,
          lastName,
          name: `${firstName} ${lastName || ''}`.trim()
        }
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });

    if (existingUser) {
      return res.status(400).json({ 
        error: existingUser.email === email ? 'Email already registered' : 'Username already taken' 
      });
    }

    // Create new user
    const user = new User({ 
      username, 
      email, 
      password, 
      firstName, 
      lastName 
    });
    await user.save();

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// Login user
router.post('/login', [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const { email, password } = req.body;

    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      console.log('Database not connected, using development mode for login');
      
      // Generate a mock token for development (accept any email/password)
      const mockToken = jwt.sign({ 
        userId: 'dev-user-id',
        email 
      }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });

      return res.json({
        message: 'Login successful (development mode)',
        token: mockToken,
        user: {
          id: 'dev-user-id',
          username: 'devuser',
          email,
          name: 'Development User'
        }
      });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token
    const token = generateToken(user._id);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      console.log('Database not connected, using development mode for user profile');
      
      return res.json({
        user: {
          id: 'dev-user-id',
          username: 'devuser',
          email: req.user.email || 'dev@example.com',
          name: 'Development User',
          coursesCount: 0
        }
      });
    }

    res.json({
      user: {
        id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        coursesCount: req.user.courses.length
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user profile (for settings page)
router.get('/profile', auth, async (req, res) => {
  try {
    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      console.log('Database not connected, using development mode for profile');
      
      return res.json({
        success: true,
        data: {
          id: 'dev-user-id',
          username: 'devuser',
          email: 'dev@example.com',
          firstName: 'Development',
          lastName: 'User',
          createdAt: new Date('2024-01-01'),
          preferences: {
            dailyTimeCommitment: 60,
            skillLevel: 'Beginner',
            learningStyle: 'Mixed',
            focusAreas: ['Web Development', 'JavaScript'],
            notifications: {
              dailyReminders: true,
              progressUpdates: true,
              courseRecommendations: false,
              mentorMessages: true
            }
          },
          stats: {
            totalCourses: 0,
            completedCourses: 0,
            totalStudyTime: 0,
            currentStreak: 0
          }
        }
      });
    }

    const user = req.user;
    res.json({
      success: true,
      data: {
        id: user._id,
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        createdAt: user.createdAt,
        preferences: user.preferences || {
          dailyTimeCommitment: 60,
          skillLevel: 'Beginner',
          learningStyle: 'Mixed',
          focusAreas: ['Programming'],
          notifications: {
            dailyReminders: true,
            progressUpdates: true,
            courseRecommendations: false,
            mentorMessages: true
          }
        },
        stats: user.stats || {
          totalCourses: 0,
          completedCourses: 0,
          totalStudyTime: 0,
          currentStreak: 0
        }
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to fetch profile' 
    });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const allowedUpdates = ['firstName', 'lastName', 'preferences'];
    const updates = {};
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Check if database is connected
    if (mongoose.connection.readyState !== 1) {
      console.log('Profile update in development mode');
      return res.json({
        success: true,
        data: {
          id: 'dev-user-id',
          ...updates
        },
        message: 'Profile updated successfully (development mode)'
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      data: user.getProfile(),
      message: 'Profile updated successfully'
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Failed to update profile' 
    });
  }
});

// Get user's course history
router.get('/courses', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      courses: user.courses.map(course => ({
        id: course.courseId,
        goal: course.course.goal,
        skillLevel: course.course.skillLevel,
        duration: course.course.duration,
        createdAt: course.createdAt
      }))
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get specific course
router.get('/courses/:courseId', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const course = user.courses.find(c => c.courseId === req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json(course.course);
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;