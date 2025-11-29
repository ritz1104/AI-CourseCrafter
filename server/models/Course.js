const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in minutes
    required: true,
    min: 5,
    max: 480
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    required: true
  },
  resources: [{
    title: String,
    url: String,
    type: {
      type: String,
      enum: ['article', 'video', 'documentation', 'tutorial', 'book']
    }
  }],
  exercises: [{
    title: String,
    description: String,
    type: {
      type: String,
      enum: ['coding', 'quiz', 'project', 'reading']
    },
    solution: String
  }],
  order: {
    type: Number,
    required: true
  }
});

const weekSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  lessons: [lessonSchema],
  weekNumber: {
    type: Number,
    required: true,
    min: 1
  },
  estimatedHours: {
    type: Number,
    required: true,
    min: 1
  }
});

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    maxlength: 1000
  },
  goal: {
    type: String,
    required: true,
    maxlength: 500
  },
  skillLevel: {
    type: String,
    required: true,
    enum: ['beginner', 'intermediate', 'advanced']
  },
  duration: {
    type: Number, // in weeks
    required: true,
    min: 1,
    max: 52
  },
  dailyTime: {
    type: Number, // in minutes
    required: true,
    min: 15,
    max: 480
  },
  techStack: [{
    type: String,
    trim: true
  }],
  weeks: [weekSchema],
  
  // User-specific data
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Course metadata
  totalLessons: {
    type: Number,
    default: 0
  },
  estimatedTotalHours: {
    type: Number,
    default: 0
  },
  
  // Progress tracking
  progress: {
    completedWeeks: {
      type: Number,
      default: 0
    },
    completedLessons: {
      type: Number,
      default: 0
    },
    currentWeek: {
      type: Number,
      default: 1
    },
    currentLesson: {
      type: Number,
      default: 1
    },
    totalStudyTime: {
      type: Number,
      default: 0 // in minutes
    },
    lastStudied: {
      type: Date,
      default: Date.now
    },
    completedLessonIds: [{
      type: String
    }],
    progressPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  
  // Course status
  status: {
    type: String,
    enum: ['active', 'completed', 'paused', 'archived'],
    default: 'active'
  },
  
  // AI Generation metadata
  generationData: {
    prompt: String,
    model: String,
    generatedAt: {
      type: Date,
      default: Date.now
    },
    version: {
      type: String,
      default: '1.0'
    }
  },
  
  // User preferences for this course
  preferences: {
    notifications: {
      type: Boolean,
      default: true
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced']
    }
  },
  
  // Social features
  isPublic: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    trim: true
  }],
  
  // Analytics
  analytics: {
    views: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Indexes for better performance
courseSchema.index({ userId: 1, status: 1 });
courseSchema.index({ 'techStack': 1 });
courseSchema.index({ skillLevel: 1 });
courseSchema.index({ createdAt: -1 });

// Virtual for completion percentage
courseSchema.virtual('completionPercentage').get(function() {
  if (!this.totalLessons || this.totalLessons === 0) return 0;
  return Math.round((this.progress.completedLessons / this.totalLessons) * 100);
});

// Pre-save middleware to calculate totals
courseSchema.pre('save', function(next) {
  // Calculate total lessons and estimated hours
  this.totalLessons = this.weeks.reduce((total, week) => total + week.lessons.length, 0);
  this.estimatedTotalHours = this.weeks.reduce((total, week) => total + week.estimatedHours, 0);
  
  // Update progress percentage
  if (this.totalLessons > 0) {
    this.progress.progressPercentage = Math.round((this.progress.completedLessons / this.totalLessons) * 100);
  }
  
  next();
});

// Instance methods
courseSchema.methods.markLessonComplete = function(weekIndex, lessonIndex) {
  const lesson = this.weeks[weekIndex]?.lessons[lessonIndex];
  if (!lesson) return false;
  
  const lessonId = `${weekIndex}-${lessonIndex}`;
  if (!this.progress.completedLessonIds.includes(lessonId)) {
    this.progress.completedLessonIds.push(lessonId);
    this.progress.completedLessons += 1;
    
    // Check if week is completed
    const weekLessons = this.weeks[weekIndex].lessons.length;
    const weekCompletedLessons = this.progress.completedLessonIds.filter(
      id => id.startsWith(`${weekIndex}-`)
    ).length;
    
    if (weekCompletedLessons === weekLessons) {
      this.progress.completedWeeks += 1;
    }
    
    this.progress.lastStudied = new Date();
  }
  
  return this.save();
};

courseSchema.methods.updateProgress = function(studyTime) {
  this.progress.totalStudyTime += studyTime;
  this.progress.lastStudied = new Date();
  return this.save();
};

courseSchema.methods.getNextLesson = function() {
  for (let weekIndex = 0; weekIndex < this.weeks.length; weekIndex++) {
    const week = this.weeks[weekIndex];
    for (let lessonIndex = 0; lessonIndex < week.lessons.length; lessonIndex++) {
      const lessonId = `${weekIndex}-${lessonIndex}`;
      if (!this.progress.completedLessonIds.includes(lessonId)) {
        return {
          week: weekIndex,
          lesson: lessonIndex,
          weekData: week,
          lessonData: week.lessons[lessonIndex]
        };
      }
    }
  }
  return null; // All lessons completed
};

courseSchema.methods.getSummary = function() {
  return {
    id: this._id,
    title: this.title,
    description: this.description,
    skillLevel: this.skillLevel,
    duration: this.duration,
    techStack: this.techStack,
    progress: this.progress.progressPercentage,
    status: this.status,
    totalLessons: this.totalLessons,
    estimatedHours: this.estimatedTotalHours,
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('Course', courseSchema);