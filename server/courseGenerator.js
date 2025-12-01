// AI-powered course generation
const aiService = require('./services/aiService');
const courseTemplates = require('./templates');

async function generateCourse(userInput) {
  try {
    // First, try AI-powered generation
    console.log('Generating course with AI...');
    const aiGeneratedCourse = await aiService.generateCourse(userInput);
    
    if (aiGeneratedCourse && aiGeneratedCourse.weeks && aiGeneratedCourse.weeks.length > 0) {
      console.log('AI course generation successful');
      return aiGeneratedCourse;
    }
  } catch (error) {
    console.error('AI generation failed, falling back to templates:', error);
  }

  // Fallback to template-based generation
  console.log('Using template-based course generation...');
  return generateTemplateBasedCourse(userInput);
}

function generateTemplateBasedCourse(userInput) {
  const { goal, skillLevel, duration, dailyTime, techStack } = userInput;
  
  // Parse duration into weeks
  const weeks = parseDuration(duration);
  
  // Select appropriate template based on goal and tech stack
  const template = selectTemplate(goal, techStack);
  
  // Generate course structure
  const course = {
    ...userInput,
    techStack: techStack.length > 0 ? techStack : template.defaultTechStack,
    weeks: [],
    estimatedTotalHours: weeks * 7 * dailyTime,
    finalProject: template.capstoneProject
  };

  // Generate weekly content
  for (let weekNum = 1; weekNum <= weeks; weekNum++) {
    const week = generateWeek(weekNum, weeks, template, skillLevel, dailyTime);
    course.weeks.push(week);
  }

  return course;
}

function parseDuration(duration) {
  // Handle both string and number inputs
  if (typeof duration === 'number') {
    return Math.max(1, Math.min(duration, 52)); // Clamp between 1-52 weeks
  }
  
  if (!duration || typeof duration !== 'string') {
    return 8; // Default to 8 weeks
  }
  
  const durationStr = duration.toLowerCase();
  if (durationStr.includes('week')) {
    return parseInt(durationStr) || 8;
  } else if (durationStr.includes('month')) {
    return (parseInt(durationStr) || 2) * 4;
  }
  return 8; // Default to 8 weeks
}

function selectTemplate(goal, techStack) {
  const goalLower = goal.toLowerCase();
  
  // Web Development
  if (goalLower.includes('web') || goalLower.includes('frontend') || goalLower.includes('backend')) {
    return courseTemplates.webDevelopment;
  }
  
  // Data Science / AI
  if (goalLower.includes('data') || goalLower.includes('ai') || goalLower.includes('machine learning')) {
    return courseTemplates.dataScience;
  }
  
  // Mobile Development
  if (goalLower.includes('mobile') || goalLower.includes('app') || goalLower.includes('react native')) {
    return courseTemplates.mobileDevelopment;
  }
  
  // DevOps
  if (goalLower.includes('devops') || goalLower.includes('cloud') || goalLower.includes('docker')) {
    return courseTemplates.devops;
  }
  
  // Check tech stack for specific frameworks
  if (techStack.some(tech => ['react', 'node', 'express', 'javascript'].includes(tech.toLowerCase()))) {
    return courseTemplates.webDevelopment;
  }
  
  if (techStack.some(tech => ['python', 'tensorflow', 'pytorch', 'pandas'].includes(tech.toLowerCase()))) {
    return courseTemplates.dataScience;
  }
  
  // Default to web development
  return courseTemplates.webDevelopment;
}

function generateWeek(weekNumber, totalWeeks, template, skillLevel, dailyTime) {
  const weekData = template.weeks[Math.min(weekNumber - 1, template.weeks.length - 1)];
  const daysPerWeek = calculateDaysPerWeek(dailyTime);
  
  const week = {
    title: `Week ${weekNumber}: ${weekData.summary?.split(' - ')[0] || 'Learning Week'}`,
    description: weekData.summary || `Week ${weekNumber} of ${template.defaultTechStack.join(', ')} learning path`,
    weekNumber: weekNumber,
    estimatedHours: Math.max(1, Math.floor(dailyTime * daysPerWeek / 60)), // Convert minutes to hours
    lessons: []
  };

  // Generate lessons from daily content
  for (let dayNum = 1; dayNum <= Math.min(daysPerWeek, weekData.days?.length || 0); dayNum++) {
    const dayIndex = Math.min(dayNum - 1, weekData.days.length - 1);
    const dayTemplate = weekData.days[dayIndex];
    
    const lesson = {
      title: dayTemplate.topic || `Day ${dayNum} Lesson`,
      description: `Learn about ${dayTemplate.topic || 'key concepts'} and practical applications`,
      content: generateLessonContent(dayTemplate, skillLevel),
      duration: Math.max(30, Math.floor(dailyTime)), // Lesson duration in minutes
      difficulty: skillLevel,
      order: dayNum,
      resources: formatResources(dayTemplate.resources || []),
      exercises: generateExercises(dayTemplate, skillLevel)
    };
    
    week.lessons.push(lesson);
  }

  // Ensure at least one lesson per week
  if (week.lessons.length === 0) {
    week.lessons.push({
      title: `Week ${weekNumber} Introduction`,
      description: `Introduction to week ${weekNumber} concepts`,
      content: `# Week ${weekNumber} Learning Objectives\n\nThis week you will learn foundational concepts and practical skills.`,
      duration: Math.max(30, Math.floor(dailyTime)),
      difficulty: skillLevel,
      order: 1,
      resources: [],
      exercises: []
    });
  }

  return week;
}

function calculateDaysPerWeek(dailyTime) {
  const hours = parseFloat(dailyTime) || 30; // dailyTime is in minutes
  if (hours >= 240) return 7; // 4+ hours per day = Full week
  if (hours >= 120) return 6; // 2+ hours per day = 6 days
  return 5; // Weekdays only for shorter sessions
}

function generateLessonContent(dayTemplate, skillLevel) {
  const topic = dayTemplate.topic || 'Learning Topic';
  const subtopics = dayTemplate.subtopics || ['Core concepts', 'Practical applications'];
  
  let content = `# ${topic}\n\n`;
  content += `## Learning Objectives\n`;
  content += `By the end of this lesson, you will be able to:\n\n`;
  
  subtopics.forEach((subtopic, index) => {
    content += `${index + 1}. Understand and apply ${subtopic.toLowerCase()}\n`;
  });
  
  content += `\n## Overview\n\n`;
  content += `This lesson covers ${topic.toLowerCase()} with a focus on practical, hands-on learning.\n\n`;
  
  content += `## Key Topics\n\n`;
  subtopics.forEach(subtopic => {
    content += `### ${subtopic}\n\n`;
    content += `Learn the fundamentals of ${subtopic.toLowerCase()} and how to apply them in real-world scenarios.\n\n`;
  });
  
  content += `## Next Steps\n\n`;
  content += `After completing this lesson, practice the concepts through the provided exercises and resources.\n`;
  
  return content;
}

function formatResources(resources) {
  return resources.map(resource => ({
    title: resource.title || 'Learning Resource',
    url: resource.url || '#',
    type: resource.type || 'article'
  }));
}

function generateExercises(dayTemplate, skillLevel) {
  const topic = dayTemplate.topic || 'concepts';
  const exercises = [];
  
  // Basic exercise
  exercises.push({
    title: `Practice ${topic}`,
    description: `Complete hands-on exercises related to ${topic.toLowerCase()}`,
    type: 'coding',
    solution: `Practice implementing the concepts covered in today's lesson.`
  });
  
  if (skillLevel !== 'beginner') {
    // Advanced exercise for intermediate/advanced
    exercises.push({
      title: `Advanced ${topic} Challenge`,
      description: `Apply ${topic.toLowerCase()} in a more complex scenario`,
      type: 'project',
      solution: `Build a small project that demonstrates mastery of the concepts.`
    });
  }
  
  return exercises;
}

module.exports = { generateCourse, generateTemplateBasedCourse };