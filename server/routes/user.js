const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const { auth } = require('../middleware/auth');
const aiService = require('../services/aiService');

// @desc    Get user statistics
// @route   GET /api/user/stats
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const user = req.user;
    
    // Get course-related stats
    const courses = await Course.find({ userId: user._id });
    
    const activeCourses = courses.filter(course => course.status === 'active').length;
    const completedCourses = courses.filter(course => course.status === 'completed').length;
    const totalStudyTime = courses.reduce((total, course) => total + course.progress.totalStudyTime, 0);
    
    // Calculate current streak
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    let currentStreak = 0;
    const recentActivity = courses.some(course => 
      course.progress.lastStudied && new Date(course.progress.lastStudied) > oneDayAgo
    );
    
    if (recentActivity) {
      currentStreak = user.stats.currentStreak;
    }

    const stats = {
      totalCourses: courses.length,
      activeCourses,
      completedCourses,
      totalStudyTime, // in minutes
      totalStudyHours: Math.round(totalStudyTime / 60 * 10) / 10,
      currentStreak,
      longestStreak: user.stats.longestStreak,
      lastActiveDate: user.stats.lastActiveDate,
      completionRate: courses.length > 0 ? Math.round((completedCourses / courses.length) * 100) : 0,
      averageProgress: courses.length > 0 
        ? Math.round(courses.reduce((sum, course) => sum + course.progress.progressPercentage, 0) / courses.length)
        : 0
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user statistics'
    });
  }
});

// @desc    Get user progress overview
// @route   GET /api/user/progress
// @access  Private
router.get('/progress', auth, async (req, res) => {
  try {
    const courses = await Course.find({ userId: req.user._id })
      .select('title progress status createdAt updatedAt')
      .sort({ updatedAt: -1 });

    const recentProgress = courses.map(course => ({
      courseId: course._id,
      title: course.title,
      progress: course.progress.progressPercentage,
      status: course.status,
      lastStudied: course.progress.lastStudied,
      totalStudyTime: course.progress.totalStudyTime,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt
    }));

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentActivity = courses.filter(course => 
      course.progress.lastStudied && new Date(course.progress.lastStudied) > sevenDaysAgo
    );

    res.json({
      success: true,
      data: {
        courses: recentProgress,
        recentActivity: recentActivity.length,
        weeklyStudyTime: recentActivity.reduce((total, course) => 
          total + course.progress.totalStudyTime, 0
        )
      }
    });
  } catch (error) {
    console.error('Error fetching user progress:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch user progress'
    });
  }
});

// @desc    Update user settings/preferences
// @route   PUT /api/user/settings
// @access  Private
router.put('/settings', auth, async (req, res) => {
  try {
    const user = req.user;
    const allowedUpdates = [
      'firstName', 'lastName', 'avatar', 'preferences'
    ];

    // Update allowed fields
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'preferences') {
          user.preferences = { ...user.preferences, ...req.body[field] };
        } else {
          user[field] = req.body[field];
        }
      }
    });

    await user.save();

    res.json({
      success: true,
      data: user.getProfile(),
      message: 'Settings updated successfully'
    });
  } catch (error) {
    console.error('Error updating user settings:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update settings'
    });
  }
});

// @desc    Get user dashboard data
// @route   GET /api/user/dashboard
// @access  Private
router.get('/dashboard', auth, async (req, res) => {
  try {
    const user = req.user;
    
    // Get active courses with recent activity
    const activeCourses = await Course.find({ 
      userId: user._id, 
      status: 'active' 
    })
    .sort({ 'progress.lastStudied': -1 })
    .limit(3)
    .select('title progress weeks estimatedTotalHours techStack');

    // Get recently completed courses
    const recentlyCompleted = await Course.find({ 
      userId: user._id, 
      status: 'completed' 
    })
    .sort({ updatedAt: -1 })
    .limit(2)
    .select('title completedAt techStack');

    // Calculate weekly goals and progress
    const weeklyGoalMinutes = user.preferences.dailyTimeCommitment * 7;
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const weeklyProgress = await Course.aggregate([
      {
        $match: {
          userId: user._id,
          'progress.lastStudied': { $gte: weekStart }
        }
      },
      {
        $group: {
          _id: null,
          totalTime: { $sum: '$progress.totalStudyTime' }
        }
      }
    ]);

    const weeklyStudyTime = weeklyProgress[0]?.totalTime || 0;

    // Get upcoming lessons
    const upcomingLessons = [];
    for (let course of activeCourses) {
      const nextLesson = course.getNextLesson();
      if (nextLesson) {
        upcomingLessons.push({
          courseId: course._id,
          courseTitle: course.title,
          weekTitle: nextLesson.weekData.title,
          lessonTitle: nextLesson.lessonData.title,
          weekIndex: nextLesson.week,
          lessonIndex: nextLesson.lesson,
          estimatedDuration: nextLesson.lessonData.duration
        });
      }
    }

    const dashboardData = {
      user: {
        name: user.firstName || user.username,
        stats: user.stats,
        preferences: user.preferences
      },
      activeCourses: activeCourses.map(course => ({
        id: course._id,
        title: course.title,
        progress: course.progress.progressPercentage,
        totalWeeks: course.weeks.length,
        completedWeeks: course.progress.completedWeeks,
        techStack: course.techStack,
        lastStudied: course.progress.lastStudied,
        nextLesson: course.getNextLesson()
      })),
      recentlyCompleted,
      upcomingLessons: upcomingLessons.slice(0, 3),
      weeklyGoal: {
        targetMinutes: weeklyGoalMinutes,
        currentMinutes: weeklyStudyTime,
        progressPercentage: Math.min(100, Math.round((weeklyStudyTime / weeklyGoalMinutes) * 100))
      },
      stats: {
        totalCourses: user.stats.totalCourses,
        completedCourses: user.stats.completedCourses,
        totalStudyTime: user.stats.totalStudyTime,
        currentStreak: user.stats.currentStreak
      }
    };

    res.json({
      success: true,
      data: dashboardData
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch dashboard data'
    });
  }
});

// @desc    Chat with AI mentor
// @route   POST /api/user/mentor-chat
// @access  Private
router.post('/mentor-chat', auth, async (req, res) => {
  try {
    const { message, conversationHistory = [] } = req.body;
    
    if (!message || message.trim() === '') {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    // Get user's current courses for context
    const userCourses = await Course.find({ userId: req.user._id, status: 'active' })
      .select('title techStack progress weeks')
      .limit(3);

    // Build context for AI
    const userContext = {
      name: req.user.firstName || req.user.username,
      activeCourses: userCourses.map(course => ({
        title: course.title,
        techStack: course.techStack,
        progress: course.progress.progressPercentage,
        currentWeek: Math.floor(course.progress.progressPercentage / 100 * course.weeks.length) + 1
      })),
      preferences: req.user.preferences
    };

    const aiResponse = await aiService.generateMentorResponse(message, conversationHistory, userContext);

    // Save conversation to user's chat history
    const userMessage = { message, sender: 'user', timestamp: new Date() };
    const mentorMessage = { message: aiResponse, sender: 'mentor', timestamp: new Date() };
    
    req.user.chatHistory = req.user.chatHistory || [];
    req.user.chatHistory.push(userMessage, mentorMessage);
    
    // Keep only last 100 messages
    if (req.user.chatHistory.length > 100) {
      req.user.chatHistory = req.user.chatHistory.slice(-100);
    }
    
    await req.user.save();

    res.json({
      success: true,
      data: {
        message: aiResponse,
        timestamp: new Date()
      }
    });
  } catch (error) {
    console.error('Error in mentor chat:', error);
    
    // Return a friendly error response instead of failing completely
    res.json({
      success: true,
      data: {
        message: "I'm having trouble connecting right now, but I'm still here to help! Could you try rephrasing your question or ask me something specific about your coding journey?",
        timestamp: new Date(),
        isError: true
      }
    });
  }
});

// @desc    Get chat history
// @route   GET /api/user/chat-history
// @access  Private
router.get('/chat-history', auth, async (req, res) => {
  try {
    const user = req.user;
    const chatHistory = user.chatHistory || [];
    
    // Return last 50 messages
    const recentHistory = chatHistory.slice(-50);
    
    res.json({
      success: true,
      data: recentHistory
    });
  } catch (error) {
    console.error('Error fetching chat history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch chat history'
    });
  }
});

// @desc    Get AI-powered course recommendations
// @route   POST /api/user/ai-recommendations
// @access  Private
router.post('/ai-recommendations', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('enrolledCourses');
    
    const userProfile = {
      skills: user.skills || [],
      learningGoals: user.learningGoals || [],
      experienceLevel: user.experienceLevel || 'beginner',
      preferredLearningStyle: user.preferences?.learningStyle || 'mixed',
      dailyTimeCommitment: user.preferences?.dailyTimeCommitment || 60
    };
    
    const completedCourses = user.enrolledCourses.filter(course => 
      course.status === 'completed'
    );
    
    const recommendations = await aiService.generatePersonalizedRecommendations(
      userProfile, 
      completedCourses
    );
    
    res.json({
      success: true,
      data: recommendations
    });
  } catch (error) {
    console.error('Error generating AI recommendations:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate recommendations'
    });
  }
});

// @desc    Generate AI-powered learning path
// @route   POST /api/user/learning-path
// @access  Private
router.post('/learning-path', auth, async (req, res) => {
  try {
    const { goalDescription, timelineWeeks, userLevel } = req.body;
    
    if (!goalDescription || !timelineWeeks) {
      return res.status(400).json({
        success: false,
        error: 'Goal description and timeline are required'
      });
    }
    
    const learningPath = await aiService.generateLearningPath(
      goalDescription,
      parseInt(timelineWeeks),
      userLevel || req.user.experienceLevel || 'beginner'
    );
    
    res.json({
      success: true,
      data: learningPath
    });
  } catch (error) {
    console.error('Error generating learning path:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate learning path'
    });
  }
});

module.exports = router;