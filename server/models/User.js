const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 20
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  firstName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  lastName: {
    type: String,
    trim: true,
    maxlength: 50
  },
  avatar: {
    type: String,
    default: null
  },
  preferences: {
    learningStyle: {
      type: String,
      enum: ['visual', 'auditory', 'kinesthetic', 'reading'],
      default: 'visual'
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner'
    },
    dailyTimeCommitment: {
      type: Number,
      default: 30, // minutes
      min: 15,
      max: 480
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true }
    }
  },
  stats: {
    totalCourses: { type: Number, default: 0 },
    completedCourses: { type: Number, default: 0 },
    totalStudyTime: { type: Number, default: 0 }, // in minutes
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastActiveDate: { type: Date, default: Date.now }
  },

  // Chat history with AI mentor
  chatHistory: [{
    message: {
      type: String,
      required: true
    },
    sender: {
      type: String,
      enum: ['user', 'mentor'],
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],

  courses: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Get user profile (without sensitive data)
userSchema.methods.getProfile = function() {
  const userObj = this.toObject();
  delete userObj.password;
  return userObj;
};

// Update user stats
userSchema.methods.updateStats = function(updates) {
  if (updates.studyTime) {
    this.stats.totalStudyTime += updates.studyTime;
  }
  if (updates.completedCourse) {
    this.stats.completedCourses += 1;
  }
  if (updates.newCourse) {
    this.stats.totalCourses += 1;
  }
  this.stats.lastActiveDate = new Date();
  return this.save();
};

// Add course to user
userSchema.methods.addCourse = function(courseId) {
  if (!this.courses.includes(courseId)) {
    this.courses.push(courseId);
    this.stats.totalCourses += 1;
  }
  return this.save();
};

// Remove course from user
userSchema.methods.removeCourse = function(courseId) {
  this.courses = this.courses.filter(id => !id.equals(courseId));
  this.stats.totalCourses = Math.max(0, this.stats.totalCourses - 1);
  return this.save();
};

// Update preferences
userSchema.methods.updatePreferences = function(newPreferences) {
  this.preferences = { ...this.preferences, ...newPreferences };
  return this.save();
};

module.exports = mongoose.model('User', userSchema);