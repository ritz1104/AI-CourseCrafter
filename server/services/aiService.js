const { GoogleGenerativeAI } = require('@google/generative-ai');

class AIService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = process.env.AI_MODEL || 'gemini-pro';
    this.maxTokens = parseInt(process.env.AI_MAX_TOKENS) || 4000;
  }

  async generateCourse(userInput) {
    const { title, description, goal, skillLevel, duration, dailyTime, techStack } = userInput;

    try {
      console.log('Generating course with AI using Gemini...');
      const prompt = this.buildCoursePrompt(userInput);
      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Parse the JSON response
      const courseData = this.parseAIResponse(text);
      
      if (courseData && courseData.weeks && courseData.weeks.length > 0) {
        console.log('AI course generation successful');
        return courseData;
      }
      
      throw new Error('Invalid AI response format');
    } catch (error) {
      console.error('AI course generation failed, falling back to templates:', error);
      // Fallback to template-based generation
      return this.fallbackCourseGeneration(userInput);
    }
  }

  buildCoursePrompt(userInput) {
    const { title, description, goal, skillLevel, duration, dailyTime, techStack } = userInput;

    return `
Create a comprehensive learning course with the following specifications:

Course Details:
- Title: ${title}
- Description: ${description}
- Goal: ${goal}
- Skill Level: ${skillLevel}
- Duration: ${duration} weeks
- Daily Time Commitment: ${dailyTime} hours
- Tech Stack: ${techStack.join(', ') || 'Not specified'}

Please generate a JSON structure with the following format:
{
  "title": "${title}",
  "description": "${description}",
  "goal": "${goal}",
  "skillLevel": "${skillLevel}",
  "duration": ${duration},
  "dailyTime": ${dailyTime},
  "techStack": [${techStack.map(t => `"${t}"`).join(', ')}],
  "estimatedTotalHours": <calculated_hours>,
  "weeks": [
    {
      "weekNumber": 1,
      "title": "Week 1 Title",
      "description": "What students will learn this week",
      "objectives": ["Learning objective 1", "Learning objective 2"],
      "lessons": [
        {
          "title": "Lesson Title",
          "description": "Lesson description",
          "content": "Detailed lesson content with explanations",
          "duration": <minutes>,
          "difficulty": "beginner", // MUST be exactly: "beginner", "intermediate", or "advanced"
          "resources": [
            {
              "title": "Resource Title",
              "url": "https://developer.mozilla.org/docs/[TOPIC]",
              "type": "article|video|tutorial|documentation",
              "estimatedTime": <minutes>
            }
          ],
          "exercises": [
            {
              "title": "Exercise Title",
              "description": "What to build/practice",
              "difficulty": "beginner", // MUST be exactly: "beginner", "intermediate", or "advanced"
              "estimatedTime": <minutes>
            }
          ]
        }
      ],
      "project": {
        "title": "Weekly Project",
        "description": "Hands-on project to apply learned concepts",
        "requirements": ["Requirement 1", "Requirement 2"],
        "estimatedTime": <hours>
      }
    }
  ],
  "finalProject": {
    "title": "Capstone Project",
    "description": "Final project combining all course concepts",
    "requirements": ["Requirement 1", "Requirement 2"],
    "milestones": ["Milestone 1", "Milestone 2"],
    "estimatedTime": <hours>
  }
}

Requirements:
1. Create ${duration} weeks of content
2. Each week should have 3-5 lessons appropriate for ${skillLevel} level
3. Focus on practical, hands-on learning
4. Include only FREE resources (articles, tutorials, documentation, free courses)
5. Progress from basic concepts to advanced applications
6. Include weekly projects and a final capstone project
7. Ensure content is suitable for ${dailyTime} hours of daily study
8. Make it relevant to the specified goal: ${goal}
9. IMPORTANT: All difficulty values MUST be exactly one of: "beginner", "intermediate", or "advanced" (no variations)
10. CRITICAL: For video resources, ONLY use these reliable sources:
    - YouTube channels: freeCodeCamp, Traversy Media, The Net Ninja, Programming with Mosh, Academind
    - Example format: "https://youtube.com/watch?v=VIDEO_ID" (use generic VIDEO_ID, don't make up specific IDs)
    - For articles: MDN Web Docs, W3Schools, official documentation sites
    - For tutorials: freeCodeCamp.org, codecademy free courses, Khan Academy
    - Do NOT generate random URLs - use placeholder formats or mention platform names only

Return ONLY the JSON structure, no additional text or formatting.
`;
  }

  parseAIResponse(text) {
    return this.parseCourseResponse(text, {});
  }

  parseCourseResponse(aiResponse, userInput) {
    try {
      // Clean the response to extract JSON
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No valid JSON found in AI response');
      }

      const courseData = JSON.parse(jsonMatch[0]);
      
      // Validate and enhance the course data
      return this.validateAndEnhanceCourse(courseData, userInput);
    } catch (error) {
      console.error('Error parsing AI response:', error);
      return this.fallbackCourseGeneration(userInput);
    }
  }

  validateAndEnhanceCourse(courseData, userInput) {
    // Ensure required fields
    courseData.title = courseData.title || userInput.title;
    courseData.description = courseData.description || userInput.description;
    courseData.goal = courseData.goal || userInput.goal;
    courseData.skillLevel = courseData.skillLevel || userInput.skillLevel;
    courseData.duration = courseData.duration || userInput.duration;
    courseData.dailyTime = courseData.dailyTime || userInput.dailyTime;
    courseData.techStack = courseData.techStack || userInput.techStack || [];

    // Calculate estimated total hours if not provided
    if (!courseData.estimatedTotalHours) {
      courseData.estimatedTotalHours = courseData.duration * 7 * courseData.dailyTime;
    }

    // Ensure weeks array exists and has correct structure
    if (!courseData.weeks || !Array.isArray(courseData.weeks)) {
      courseData.weeks = [];
    }

    // Validate each week
    courseData.weeks = courseData.weeks.map((week, index) => {
      return {
        weekNumber: week.weekNumber || index + 1,
        title: week.title || `Week ${index + 1}`,
        description: week.description || `Learning objectives for week ${index + 1}`,
        objectives: week.objectives || [],
        lessons: this.validateLessons(week.lessons || []),
        project: week.project || {
          title: `Week ${index + 1} Project`,
          description: 'Apply the concepts learned this week',
          requirements: [],
          estimatedTime: courseData.dailyTime * 2
        },
        estimatedHours: week.estimatedHours || courseData.dailyTime * 7 // Calculate based on daily time
      };
    });

    // Ensure final project exists
    if (!courseData.finalProject) {
      courseData.finalProject = {
        title: 'Final Capstone Project',
        description: 'Comprehensive project combining all course concepts',
        requirements: [],
        milestones: [],
        estimatedTime: courseData.dailyTime * 10
      };
    }

    return courseData;
  }

  validateLessons(lessons) {
    if (!Array.isArray(lessons)) return [];

    return lessons.map((lesson, index) => ({
      title: lesson.title || 'Lesson',
      description: lesson.description || 'Lesson description',
      content: lesson.content || 'Lesson content will be provided',
      duration: Math.min(lesson.duration || 60, 480), // Cap at 480 minutes (8 hours)
      difficulty: this.normalizeDifficulty(lesson.difficulty) || 'beginner',
      resources: this.validateResources(lesson.resources || []),
      exercises: this.validateExercises(lesson.exercises || []),
      order: lesson.order || index + 1
    }));
  }

  normalizeDifficulty(difficulty) {
    if (!difficulty) return 'beginner';
    
    const normalizedDifficulty = difficulty.toString().toLowerCase().trim();
    
    // Map common AI-generated difficulty values to valid enum values
    const difficultyMapping = {
      'advanced-beginner': 'beginner',
      'beginner-intermediate': 'intermediate',
      'intermediate-advanced': 'advanced',
      'entry-level': 'beginner',
      'basic': 'beginner',
      'easy': 'beginner',
      'medium': 'intermediate',
      'hard': 'advanced',
      'expert': 'advanced',
      'novice': 'beginner',
      'pro': 'advanced',
      'professional': 'advanced'
    };
    
    // Check if it's already a valid enum value
    const validDifficulties = ['beginner', 'intermediate', 'advanced'];
    if (validDifficulties.includes(normalizedDifficulty)) {
      return normalizedDifficulty;
    }
    
    // Map using the mapping table
    return difficultyMapping[normalizedDifficulty] || 'beginner';
  }

  validateResources(resources) {
    if (!Array.isArray(resources)) return [];

    const validResourceTypes = ['article', 'video', 'documentation', 'tutorial', 'book'];

    return resources.map(resource => {
      let resourceType = resource.type || 'article';
      
      // Map common AI-generated types to valid enum values
      const typeMapping = {
        'free_course': 'tutorial',
        'course': 'tutorial',
        'online_course': 'tutorial',
        'youtube': 'video',
        'youtube_video': 'video',
        'website': 'article',
        'blog': 'article',
        'guide': 'tutorial',
        'docs': 'documentation',
        'reference': 'documentation'
      };
      
      if (typeMapping[resourceType]) {
        resourceType = typeMapping[resourceType];
      } else if (!validResourceTypes.includes(resourceType)) {
        resourceType = 'article'; // Default fallback
      }

      // Validate and fix URLs
      let validatedUrl = this.validateResourceUrl(resource.url, resource.title, resourceType);

      return {
        title: resource.title || 'Learning Resource',
        url: validatedUrl,
        type: resourceType,
        estimatedTime: resource.estimatedTime || 30
      };
    });
  }

  validateResourceUrl(url, title, type) {
    // If URL is clearly invalid or fake, replace with reliable alternatives
    if (!url || url === '#' || url.includes('example.com') || url.includes('placeholder') || url.includes('VIDEO_ID')) {
      return this.getReliableResourceUrl(title, type);
    }

    // Check if URL looks suspicious (random domains, non-existent paths)
    const suspiciousPatterns = [
      /fake-url/i,
      /test-link/i,
      /random-domain/i,
      /placeholder/i,
      /example\.com/i,
      /localhost/i,
      /127\.0\.0\.1/i
    ];

    if (suspiciousPatterns.some(pattern => pattern.test(url))) {
      return this.getReliableResourceUrl(title, type);
    }

    return url;
  }

  getReliableResourceUrl(title, type) {
    const lowerTitle = title.toLowerCase();
    
    switch (type) {
      case 'video':
        // Return search URLs for reliable YouTube channels
        if (lowerTitle.includes('javascript') || lowerTitle.includes('js')) {
          return 'https://youtube.com/results?search_query=javascript+tutorial+freecodecamp';
        }
        if (lowerTitle.includes('react')) {
          return 'https://youtube.com/results?search_query=react+tutorial+traversy+media';
        }
        if (lowerTitle.includes('node') || lowerTitle.includes('backend')) {
          return 'https://youtube.com/results?search_query=nodejs+tutorial+programming+with+mosh';
        }
        if (lowerTitle.includes('python')) {
          return 'https://youtube.com/results?search_query=python+tutorial+freecodecamp';
        }
        return 'https://youtube.com/results?search_query=' + encodeURIComponent(title + ' tutorial');
        
      case 'documentation':
        if (lowerTitle.includes('javascript') || lowerTitle.includes('js')) {
          return 'https://developer.mozilla.org/en-US/docs/Web/JavaScript';
        }
        if (lowerTitle.includes('react')) {
          return 'https://reactjs.org/docs/getting-started.html';
        }
        if (lowerTitle.includes('node')) {
          return 'https://nodejs.org/en/docs/';
        }
        if (lowerTitle.includes('html')) {
          return 'https://developer.mozilla.org/en-US/docs/Web/HTML';
        }
        if (lowerTitle.includes('css')) {
          return 'https://developer.mozilla.org/en-US/docs/Web/CSS';
        }
        return 'https://developer.mozilla.org/en-US/docs/Web';
        
      case 'tutorial':
        return 'https://freecodecamp.org/learn';
        
      case 'article':
      default:
        if (lowerTitle.includes('javascript') || lowerTitle.includes('js')) {
          return 'https://javascript.info/';
        }
        if (lowerTitle.includes('react')) {
          return 'https://react.dev/learn';
        }
        return 'https://developer.mozilla.org/en-US/docs/Learn';
    }
  }

  validateExercises(exercises) {
    if (!Array.isArray(exercises)) return [];

    return exercises.map(exercise => ({
      title: exercise.title || 'Practice Exercise',
      description: exercise.description || 'Practice what you learned',
      difficulty: this.normalizeDifficulty(exercise.difficulty) || 'beginner',
      estimatedTime: exercise.estimatedTime || 45
    }));
  }

  fallbackCourseGeneration(userInput) {
    // Use the template-based generation directly to avoid infinite loop
    const courseGenerator = require('../courseGenerator');
    return courseGenerator.generateTemplateBasedCourse(userInput);
  }

  async generateLessonContent(lessonTitle, weekContext, skillLevel) {
    try {
      const prompt = `
Generate detailed lesson content for: "${lessonTitle}"

Context:
- Week: ${weekContext}
- Skill Level: ${skillLevel}

Create a comprehensive lesson with:
1. Introduction and learning objectives
2. Core concepts explanation
3. Step-by-step instructions
4. Code examples (if applicable)
5. Common pitfalls and how to avoid them
6. Summary and key takeaways

Format as markdown with clear sections. Keep it practical and hands-on.
`;

      const model = this.genAI.getGenerativeModel({ model: this.model });
      
      const fullPrompt = `You are an expert programming instructor. Create detailed, practical lesson content.\n\n${prompt}`;
      
      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error('Error generating lesson content:', error);
      return `# ${lessonTitle}\n\nLesson content will be generated based on your learning objectives.`;
    }
  }

  async generateProjectIdea(weekObjectives, skillLevel, techStack) {
    try {
      const prompt = `
Generate a hands-on project idea based on:

Week Objectives: ${weekObjectives.join(', ')}
Skill Level: ${skillLevel}
Tech Stack: ${techStack.join(', ')}

Create a project that:
1. Applies the week's concepts
2. Is appropriate for ${skillLevel} level
3. Can be completed in 2-4 hours
4. Uses the specified tech stack
5. Has clear requirements and deliverables

Format as JSON:
{
  "title": "Project Title",
  "description": "What the project is about",
  "requirements": ["Requirement 1", "Requirement 2"],
  "steps": ["Step 1", "Step 2"],
  "estimatedTime": <hours>
}
`;

      const model = this.genAI.getGenerativeModel({ model: this.model });
      
      const fullPrompt = `You are a project designer for coding bootcamps. Create practical, achievable projects.\n\n${prompt}`;
      
      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const responseText = response.text();
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Invalid project response format');
    } catch (error) {
      console.error('Error generating project idea:', error);
      return {
        title: 'Weekly Project',
        description: 'Apply the concepts you learned this week',
        requirements: ['Use the technologies covered', 'Implement core concepts'],
        steps: ['Plan your approach', 'Build the project', 'Test and refine'],
        estimatedTime: 3
      };
    }
  }

  async generateStudyPlan(course, preferences) {
    try {
      const prompt = `
Generate a personalized study plan for the following course:

Course: ${course.title}
Progress: ${course.progress.progressPercentage}% complete
Skill Level: ${course.skillLevel}
Daily Time Available: ${preferences.schedule?.dailyHours || course.dailyTime} hours

User Preferences:
- Schedule: ${JSON.stringify(preferences.schedule || {})}
- Learning Goals: ${JSON.stringify(preferences.goals || [])}
- Preferences: ${JSON.stringify(preferences.preferences || {})}

Create a personalized study plan with:
1. Weekly schedule recommendations
2. Priority areas based on current progress
3. Study techniques suited for the skill level
4. Time management suggestions
5. Milestone checkpoints

Format as JSON:
{
  "weeklySchedule": {},
  "priorityAreas": [],
  "studyTechniques": [],
  "milestones": [],
  "estimatedCompletion": "date"
}
`;

      const model = this.genAI.getGenerativeModel({ model: this.model });
      
      const fullPrompt = `You are an expert learning coach. Create personalized, achievable study plans.\n\n${prompt}`;
      
      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const responseText = response.text();
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      throw new Error('Invalid study plan response format');
    } catch (error) {
      console.error('Error generating study plan:', error);
      return {
        weeklySchedule: {
          monday: ['Review previous concepts', 'New lesson'],
          tuesday: ['Hands-on practice'],
          wednesday: ['Project work'],
          thursday: ['New lesson', 'Exercises'],
          friday: ['Review and practice'],
          saturday: ['Project development'],
          sunday: ['Rest or light review']
        },
        priorityAreas: ['Core concepts', 'Practical application'],
        studyTechniques: ['Active learning', 'Project-based practice'],
        milestones: ['Weekly assessments', 'Project completion'],
        estimatedCompletion: 'Based on current progress'
      };
    }
  }

  // Generate mentor response for chat
  async generateMentorResponse(userMessage, conversationHistory, userContext) {
    try {
      console.log('Generating AI mentor response with Gemini...');
      const prompt = this.buildMentorPrompt(userMessage, conversationHistory, userContext);
      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      if (text && text.trim().length > 0) {
        console.log('AI mentor response generated successfully');
        return text.trim();
      }
      
      throw new Error('Empty AI response');
    } catch (error) {
      console.error('AI mentor response failed, using intelligent fallback:', error);
      return this.getIntelligentFallbackResponse(userMessage, userContext);
    }
  }

  buildMentorPrompt(userMessage, conversationHistory, userContext) {
    const historyText = conversationHistory
      .slice(-10)
      .map(msg => `${msg.sender === 'user' ? 'Student' : 'Mentor'}: ${msg.message}`)
      .join('\n');

    const activeCoursesText = userContext.activeCourses.length > 0 
      ? userContext.activeCourses.map(course => 
          `- ${course.title} (${course.techStack.join(', ')}) - ${course.progress}% complete, Week ${course.currentWeek}`
        ).join('\n')
      : 'No active courses';

    return `You are an experienced coding mentor. Help ${userContext.name} with their programming journey.

Active Courses:
${activeCoursesText}

Conversation:
${historyText}

Student: ${userMessage}

Provide helpful, encouraging coding advice in 2-3 sentences.`;
  }

  // Intelligent fallback responses based on keywords and context
  getIntelligentFallbackResponse(userMessage, userContext) {
    const message = userMessage.toLowerCase();
    const userName = userContext.name || 'there';
    
    // Keyword-based responses
    if (message.includes('error') || message.includes('bug') || message.includes('debug')) {
      return `Hi ${userName}! Debugging can be frustrating, but it's a crucial skill. Start by reading the error message carefully - it usually points to the exact problem. Try console.log() to trace your variables, and don't hesitate to break down your code into smaller parts to isolate the issue.`;
    }
    
    if (message.includes('javascript') || message.includes('js')) {
      return `JavaScript is a powerful language! Remember that it's dynamically typed, so always check your variable types. Use const/let instead of var, and don't forget about asynchronous programming with async/await. The browser dev tools are your best friend for JavaScript debugging.`;
    }
    
    if (message.includes('react')) {
      return `React is all about thinking in components! Remember the key principles: props flow down, events flow up, and state should be as close to where it's used as possible. Use functional components with hooks, and don't forget to handle side effects in useEffect.`;
    }
    
    if (message.includes('python')) {
      return `Python is beginner-friendly but powerful! Focus on writing readable code - Python's philosophy is that code should be easy to read. Use list comprehensions, leverage the extensive standard library, and remember that indentation matters in Python.`;
    }
    
    if (message.includes('algorithm') || message.includes('data structure')) {
      return `Algorithms and data structures are the foundation of good programming! Start with understanding Big O notation, then master arrays, linked lists, stacks, and queues. Practice with coding challenges, but focus on understanding the 'why' behind each solution.`;
    }
    
    if (message.includes('learn') || message.includes('study')) {
      return `Great attitude toward learning! The best way to learn programming is through hands-on practice. Build projects, contribute to open source, and don't be afraid to make mistakes - they're valuable learning opportunities. Consistency beats intensity every time.`;
    }
    
    if (message.includes('project') || message.includes('build')) {
      return `Building projects is the best way to solidify your learning! Start small and gradually increase complexity. Focus on solving real problems you care about - it'll keep you motivated. Don't worry about making it perfect; focus on making it work first, then improve it.`;
    }
    
    // Course-specific responses
    if (userContext.activeCourses.length > 0) {
      const currentCourse = userContext.activeCourses[0];
      return `Hi ${userName}! I see you're working on ${currentCourse.title}. You're ${currentCourse.progress}% through - keep up the great work! ${currentCourse.techStack.join(' and ')} are valuable skills. What specific part of the course would you like help with?`;
    }
    
    // General encouraging responses
    const generalResponses = [
      `Hi ${userName}! I'm here to help with your coding journey. What would you like to learn or discuss today?`,
      `Great question! Programming is all about breaking down problems into smaller, manageable pieces. What specific challenge are you facing?`,
      `Hello! I love helping developers grow their skills. Whether it's debugging, learning new concepts, or planning your next project, I'm here to help.`,
      `Hi there! Every expert programmer was once a beginner. What can I help you with on your learning path today?`
    ];
    
    return generalResponses[Math.floor(Math.random() * generalResponses.length)];
  }

  // AI-powered course personalization
  async generatePersonalizedRecommendations(userProfile, completedCourses) {
    try {
      console.log('Generating personalized course recommendations with AI...');
      const prompt = `
Based on the user's profile and learning history, recommend the next best courses:

User Profile:
- Skills: ${userProfile.skills.join(', ')}
- Learning Goals: ${userProfile.learningGoals.join(', ')}
- Experience Level: ${userProfile.experienceLevel}
- Preferred Learning Style: ${userProfile.preferredLearningStyle}
- Daily Time Commitment: ${userProfile.dailyTimeCommitment} minutes

Completed Courses:
${completedCourses.map(course => `- ${course.title} (${course.techStack.join(', ')})`).join('\n')}

Provide 3-5 personalized course recommendations in JSON format:
{
  "recommendations": [
    {
      "title": "Recommended Course Title",
      "description": "Why this course is perfect for the user",
      "difficulty": "beginner|intermediate|advanced",
      "estimatedWeeks": 4,
      "techStack": ["Technology1", "Technology2"],
      "reasonForRecommendation": "Specific reason why this fits their profile"
    }
  ]
}
`;

      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const recommendations = JSON.parse(text);
      return recommendations.recommendations || [];
    } catch (error) {
      console.error('AI personalization failed, using basic recommendations:', error);
      return this.getBasicRecommendations(userProfile, completedCourses);
    }
  }

  getBasicRecommendations(userProfile, completedCourses) {
    // Fallback recommendations based on user profile
    const recommendations = [];
    
    if (userProfile.experienceLevel === 'beginner' && completedCourses.length === 0) {
      recommendations.push({
        title: "Complete Web Development Fundamentals",
        description: "Perfect starting point for web development",
        difficulty: "beginner",
        estimatedWeeks: 8,
        techStack: ["HTML", "CSS", "JavaScript"],
        reasonForRecommendation: "Ideal foundation for beginners"
      });
    }
    
    return recommendations;
  }

  // AI-powered learning path generation
  async generateLearningPath(goalDescription, timelineWeeks, userLevel) {
    try {
      console.log('Generating AI-powered learning path...');
      const prompt = `
Create a comprehensive learning path for the following goal:

Goal: ${goalDescription}
Timeline: ${timelineWeeks} weeks
User Level: ${userLevel}

Generate a structured learning path in JSON format:
{
  "learningPath": {
    "title": "Learning Path Title",
    "description": "Brief description of the learning journey",
    "totalWeeks": ${timelineWeeks},
    "phases": [
      {
        "phase": 1,
        "title": "Phase Title",
        "weeks": "1-4",
        "description": "What will be learned in this phase",
        "keySkills": ["Skill1", "Skill2"],
        "suggestedCourses": [
          {
            "title": "Course Title",
            "description": "Course description",
            "estimatedWeeks": 4,
            "techStack": ["Tech1", "Tech2"]
          }
        ]
      }
    ],
    "finalProject": "Description of capstone project",
    "careerOutcomes": ["Possible career path 1", "Possible career path 2"]
  }
}

Make it practical and focused on real-world skills.
`;

      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const learningPath = JSON.parse(text);
      return learningPath.learningPath;
    } catch (error) {
      console.error('AI learning path generation failed:', error);
      return this.getBasicLearningPath(goalDescription, timelineWeeks, userLevel);
    }
  }

  getBasicLearningPath(goalDescription, timelineWeeks, userLevel) {
    return {
      title: `${goalDescription} Learning Path`,
      description: `A structured ${timelineWeeks}-week journey to achieve your goal`,
      totalWeeks: timelineWeeks,
      phases: [
        {
          phase: 1,
          title: "Foundation Phase",
          weeks: "1-4",
          description: "Building fundamental skills and understanding",
          keySkills: ["Basic concepts", "Core principles"],
          suggestedCourses: []
        }
      ],
      finalProject: "Apply learned skills in a comprehensive project",
      careerOutcomes: ["Enhanced technical skills", "Career advancement opportunities"]
    };
  }

  // AI-powered course content analysis
  async analyzeCourseContent(course) {
    try {
      console.log('Analyzing course content with AI...');
      const prompt = `
Analyze the following course and provide improvement suggestions:

Course Title: ${course.title}
Description: ${course.description}
Skill Level: ${course.skillLevel}
Duration: ${course.duration} weeks
Tech Stack: ${course.techStack.join(', ')}

Week Summaries:
${course.weeks.map((week, index) => 
  `Week ${index + 1}: ${week.title} - ${week.description}`
).join('\n')}

Provide analysis in JSON format:
{
  "analysis": {
    "strengths": ["Strength 1", "Strength 2"],
    "weaknesses": ["Weakness 1", "Weakness 2"],
    "suggestions": [
      {
        "area": "Content Structure",
        "suggestion": "Specific improvement suggestion",
        "priority": "high|medium|low"
      }
    ],
    "difficultyAssessment": "Is the difficulty appropriate?",
    "engagementScore": 8,
    "completionPrediction": "85% likely to complete",
    "recommendedImprovements": [
      "Add more hands-on projects",
      "Include video explanations"
    ]
  }
}
`;

      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const analysis = JSON.parse(text);
      return analysis.analysis;
    } catch (error) {
      console.error('AI course analysis failed:', error);
      return this.getBasicCourseAnalysis(course);
    }
  }

  getBasicCourseAnalysis(course) {
    return {
      strengths: ["Well-structured content", "Comprehensive coverage"],
      weaknesses: ["Could benefit from more examples"],
      suggestions: [
        {
          area: "Content Enhancement",
          suggestion: "Add more practical exercises",
          priority: "medium"
        }
      ],
      difficultyAssessment: "Appropriate for the target skill level",
      engagementScore: 7,
      completionPrediction: "75% likely to complete",
      recommendedImprovements: [
        "Add progress checkpoints",
        "Include peer learning opportunities"
      ]
    };
  }
}

module.exports = new AIService();