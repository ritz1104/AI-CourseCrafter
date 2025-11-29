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
    weekNumber,
    summary: weekData.summary,
    days: [],
    miniProject: weekData.miniProject
  };

  // Generate daily content
  for (let dayNum = 1; dayNum <= daysPerWeek; dayNum++) {
    const dayIndex = Math.min(dayNum - 1, weekData.days.length - 1);
    const dayTemplate = weekData.days[dayIndex];
    
    const day = {
      dayNumber: dayNum,
      topic: dayTemplate.topic,
      subtopics: adjustSubtopicsForSkillLevel(dayTemplate.subtopics, skillLevel),
      resources: selectResourcesForDay(dayTemplate.resources, skillLevel, dailyTime)
    };
    
    week.days.push(day);
  }

  return week;
}

function calculateDaysPerWeek(dailyTime) {
  const hours = parseFloat(dailyTime) || 1;
  if (hours >= 4) return 7; // Full week
  if (hours >= 2) return 6; // 6 days
  return 5; // Weekdays only
}

function adjustSubtopicsForSkillLevel(subtopics, skillLevel) {
  if (skillLevel === 'beginner') {
    return subtopics.slice(0, Math.max(2, Math.floor(subtopics.length * 0.7)));
  } else if (skillLevel === 'advanced') {
    return [...subtopics, ...getAdvancedSubtopics()];
  }
  return subtopics;
}

function getAdvancedSubtopics() {
  return ['Advanced patterns and best practices', 'Performance optimization', 'Testing strategies'];
}

function selectResourcesForDay(resources, skillLevel, dailyTime) {
  const hours = parseFloat(dailyTime) || 1;
  let resourceCount = Math.max(2, Math.floor(hours * 1.5));
  
  if (skillLevel === 'beginner') {
    resourceCount = Math.max(3, resourceCount);
  }
  
  return resources.slice(0, resourceCount);
}

module.exports = { generateCourse, generateTemplateBasedCourse };