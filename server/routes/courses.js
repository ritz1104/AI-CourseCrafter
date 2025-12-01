const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const aiService = require('../services/aiService');
const { generateCourse } = require('../courseGenerator');

// @desc    Get all courses for authenticated user
// @route   GET /api/courses
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const courses = await Course.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .select('-weeks.lessons.content -weeks.lessons.exercises.solution');
    
    const courseSummaries = courses.map(course => course.getSummary());
    
    res.json({
      success: true,
      data: courseSummaries,
      count: courses.length
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch courses'
    });
  }
});

// @desc    Get specific course by ID
// @route   GET /api/courses/:id
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    res.json({
      success: true,
      data: course
    });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch course'
    });
  }
});

// @desc    Generate course with AI
// @route   POST /api/courses/generate
// @access  Private
router.post('/generate', auth, async (req, res) => {
  try {
    const {
      title,
      description,
      goal,
      skillLevel,
      duration,
      dailyTime,
      techStack
    } = req.body;

    console.log('AI course generation request:', req.body);

    // Validation
    if (!title || !description || !goal || !skillLevel || !duration || !dailyTime) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields for AI generation'
      });
    }

    // Generate course using AI
    const generatedCourse = await generateCourse({
      title,
      description,
      goal,
      skillLevel,
      duration: duration, // Keep as string for parseDuration to handle
      dailyTime: parseInt(dailyTime),
      techStack: Array.isArray(techStack) ? techStack : (techStack ? techStack.split(',').map(t => t.trim()) : [])
    });

    if (!generatedCourse) {
      return res.status(500).json({
        success: false,
        error: 'Failed to generate course content'
      });
    }

    // Create and save the course
    const course = new Course({
      ...generatedCourse,
      userId: req.user._id,
      generationData: {
        method: 'ai',
        generatedAt: new Date(),
        userInput: req.body
      }
    });

    await course.save();

    // Add course to user's courses array
    await req.user.addCourse(course._id);

    res.status(201).json({
      success: true,
      data: course.getSummary(),
      message: 'AI-powered course generated successfully',
      generationMethod: 'ai'
    });
  } catch (error) {
    console.error('Error generating course with AI:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate course with AI',
      details: error.message
    });
  }
});

// @desc    Create/Save a new course
// @route   POST /api/courses
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const {
      title,
      description,
      goal,
      skillLevel,
      duration,
      dailyTime,
      techStack,
      weeks,
      generationData
    } = req.body;

    // Debug logging
    console.log('Course creation request body:', req.body);
    console.log('User from auth middleware:', req.user);

    // Validation
    if (!title || !description || !goal || !skillLevel || !duration || !dailyTime) {
      console.log('Validation failed - missing fields:', {
        title: !!title,
        description: !!description,
        goal: !!goal,
        skillLevel: !!skillLevel,
        duration: !!duration,
        dailyTime: !!dailyTime
      });
      return res.status(400).json({
        success: false,
        error: 'Missing required fields',
        details: {
          title: !!title,
          description: !!description,
          goal: !!goal,
          skillLevel: !!skillLevel,
          duration: !!duration,
          dailyTime: !!dailyTime
        }
      });
    }

    // Create new course
    const course = new Course({
      title,
      description,
      goal,
      skillLevel,
      duration,
      dailyTime,
      techStack: techStack || [],
      weeks: weeks || [],
      userId: req.user._id,
      generationData
    });

    await course.save();

    // Add course to user's courses array
    await req.user.addCourse(course._id);

    res.status(201).json({
      success: true,
      data: course.getSummary(),
      message: 'Course created successfully'
    });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create course'
    });
  }
});

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    // Update allowed fields
    const allowedUpdates = [
      'title', 'description', 'status', 'preferences'
    ];
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    });

    await course.save();

    res.json({
      success: true,
      data: course.getSummary(),
      message: 'Course updated successfully'
    });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update course'
    });
  }
});

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    await Course.findByIdAndDelete(req.params.id);
    
    // Remove course from user's courses array
    await req.user.removeCourse(req.params.id);

    res.json({
      success: true,
      message: 'Course deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete course'
    });
  }
});

// @desc    Update course progress
// @route   PUT /api/courses/:id/progress
// @access  Private
router.put('/:id/progress', auth, async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    const { weekIndex, lessonIndex, studyTime } = req.body;

    // Mark lesson as complete if specified
    if (weekIndex !== undefined && lessonIndex !== undefined) {
      await course.markLessonComplete(weekIndex, lessonIndex);
    }

    // Update study time if specified
    if (studyTime && studyTime > 0) {
      await course.updateProgress(studyTime);
      
      // Update user stats
      await req.user.updateStats({ studyTime });
    }

    // Check if course is completed
    if (course.progress.progressPercentage === 100 && course.status !== 'completed') {
      course.status = 'completed';
      await course.save();
      
      // Update user completion stats
      await req.user.updateStats({ completedCourse: true });
    }

    res.json({
      success: true,
      data: {
        progress: course.progress,
        nextLesson: course.getNextLesson()
      },
      message: 'Progress updated successfully'
    });
  } catch (error) {
    console.error('Error updating progress:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update progress'
    });
  }
});

// @desc    Get course analytics/stats
// @route   GET /api/courses/:id/stats
// @access  Private
router.get('/:id/stats', auth, async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    const stats = {
      progressPercentage: course.progress.progressPercentage,
      completedLessons: course.progress.completedLessons,
      totalLessons: course.totalLessons,
      completedWeeks: course.progress.completedWeeks,
      totalWeeks: course.weeks.length,
      totalStudyTime: course.progress.totalStudyTime,
      estimatedRemainingTime: Math.max(0, course.estimatedTotalHours * 60 - course.progress.totalStudyTime),
      lastStudied: course.progress.lastStudied,
      nextLesson: course.getNextLesson(),
      status: course.status
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching course stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch course statistics'
    });
  }
});

// @desc    Get lesson content with AI enhancement
// @route   GET /api/courses/:id/weeks/:weekIndex/lessons/:lessonIndex
// @access  Private
router.get('/:id/weeks/:weekIndex/lessons/:lessonIndex', auth, async (req, res) => {
  try {
    const { weekIndex, lessonIndex } = req.params;
    
    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    const week = course.weeks[parseInt(weekIndex)];
    const lesson = week?.lessons[parseInt(lessonIndex)];

    if (!lesson) {
      return res.status(404).json({
        success: false,
        error: 'Lesson not found'
      });
    }

    // Enhance lesson content with AI if needed
    let enhancedContent = lesson.content;
    if (!lesson.content || lesson.content.length < 100) {
      try {
        enhancedContent = await aiService.generateLessonContent(
          lesson.title,
          week.title || `Week ${week.weekNumber}`,
          course.skillLevel
        );
      } catch (aiError) {
        console.error('Failed to enhance lesson content with AI:', aiError);
        // Keep original content if AI fails
      }
    }

    res.json({
      success: true,
      data: {
        week: {
          title: week.title,
          description: week.description,
          weekNumber: week.weekNumber
        },
        lesson: {
          ...lesson.toObject(),
          content: enhancedContent
        },
        lessonId: `${weekIndex}-${lessonIndex}`,
        isCompleted: course.progress.completedLessonIds.includes(`${weekIndex}-${lessonIndex}`)
      }
    });
  } catch (error) {
    console.error('Error fetching lesson:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch lesson'
    });
  }
});

// @desc    Generate personalized study plan
// @route   POST /api/courses/:id/study-plan
// @access  Private
router.post('/:id/study-plan', auth, async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    const { preferences, schedule, goals } = req.body;

    // Generate personalized study plan using AI
    const studyPlan = await aiService.generateStudyPlan(course, {
      preferences,
      schedule,
      goals,
      currentProgress: course.progress
    });

    res.json({
      success: true,
      data: studyPlan,
      message: 'Personalized study plan generated'
    });
  } catch (error) {
    console.error('Error generating study plan:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate study plan'
    });
  }
});

// @desc    Analyze course with AI for improvements
// @route   POST /api/courses/:id/ai-analysis
// @access  Private
router.post('/:id/ai-analysis', auth, async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        error: 'Course not found'
      });
    }

    const analysis = await aiService.analyzeCourseContent(course);

    res.json({
      success: true,
      data: analysis,
      message: 'Course analysis completed'
    });
  } catch (error) {
    console.error('Error analyzing course:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to analyze course'
    });
  }
});

module.exports = router;