// Course templates for different learning paths
const courseTemplates = {
  webDevelopment: {
    defaultTechStack: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express'],
    capstoneProject: "Build a full-stack e-commerce web application with user authentication, product catalog, shopping cart, payment integration, and admin dashboard using React, Node.js, Express, and MongoDB",
    weeks: [
      {
        summary: "HTML & CSS Fundamentals - Building the foundation of web development",
        miniProject: "Create a responsive personal portfolio website with modern CSS techniques",
        days: [
          {
            topic: "HTML Structure and Semantics",
            subtopics: ["HTML5 semantic elements", "Document structure", "Forms and inputs", "Accessibility basics"],
            resources: [
              { title: "HTML Crash Course For Absolute Beginners", type: "video", url: "https://www.youtube.com/watch?v=UB1O30fR-EE" },
              { title: "MDN HTML Basics", type: "documentation", url: "https://developer.mozilla.org/en-US/docs/Learn/Getting_started_with_the_web/HTML_basics" },
              { title: "HTML Forms - Complete Guide", type: "article", url: "https://www.freecodecamp.org/news/html-forms-tutorial/" }
            ]
          },
          {
            topic: "CSS Styling and Layout",
            subtopics: ["CSS selectors", "Box model", "Flexbox layout", "Grid layout", "Responsive design"],
            resources: [
              { title: "CSS Crash Course For Absolute Beginners", type: "video", url: "https://www.youtube.com/watch?v=yfoY53QXEnI" },
              { title: "CSS Flexbox Complete Guide", type: "article", url: "https://css-tricks.com/snippets/css/a-guide-to-flexbox/" },
              { title: "CSS Grid Interactive Guide", type: "tutorial", url: "https://cssgridgarden.com/" }
            ]
          },
          {
            topic: "Advanced CSS Techniques",
            subtopics: ["CSS animations", "Transitions", "Sass/SCSS", "CSS variables", "Modern CSS features"],
            resources: [
              { title: "CSS Animation Tutorial", type: "video", url: "https://www.youtube.com/watch?v=zHUpx90NerM" },
              { title: "Sass Crash Course", type: "video", url: "https://www.youtube.com/watch?v=nu5mdN2JIwM" },
              { title: "CSS Custom Properties Guide", type: "article", url: "https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties" }
            ]
          },
          {
            topic: "Responsive Web Design",
            subtopics: ["Mobile-first approach", "Media queries", "Responsive images", "Progressive enhancement"],
            resources: [
              { title: "Responsive Web Design Tutorial", type: "video", url: "https://www.youtube.com/watch?v=srvUrASNdxk" },
              { title: "Responsive Images Guide", type: "article", url: "https://developer.mozilla.org/en-US/docs/Learn/HTML/Multimedia_and_embedding/Responsive_images" },
              { title: "Mobile First Design Principles", type: "article", url: "https://www.freecodecamp.org/news/taking-the-right-approach-to-responsive-web-design/" }
            ]
          },
          {
            topic: "CSS Frameworks and Tools",
            subtopics: ["Bootstrap basics", "CSS preprocessing", "PostCSS", "CSS-in-JS introduction"],
            resources: [
              { title: "Bootstrap 5 Crash Course", type: "video", url: "https://www.youtube.com/watch?v=4sosXZsdy-s" },
              { title: "Bootstrap Documentation", type: "documentation", url: "https://getbootstrap.com/docs/5.3/getting-started/introduction/" },
              { title: "CSS Frameworks Comparison", type: "article", url: "https://www.freecodecamp.org/news/css-frameworks-bootstrap-vs-tailwind/" }
            ]
          }
        ]
      },
      {
        summary: "JavaScript Fundamentals - Programming logic and DOM manipulation",
        miniProject: "Build an interactive to-do list application with local storage",
        days: [
          {
            topic: "JavaScript Basics",
            subtopics: ["Variables and data types", "Operators", "Control flow", "Functions", "Scope"],
            resources: [
              { title: "JavaScript Crash Course For Beginners", type: "video", url: "https://www.youtube.com/watch?v=hdI2bqOjy3c" },
              { title: "JavaScript.info - The Modern Tutorial", type: "documentation", url: "https://javascript.info/" },
              { title: "FreeCodeCamp JavaScript Course", type: "tutorial", url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/" }
            ]
          },
          {
            topic: "DOM Manipulation",
            subtopics: ["Selecting elements", "Modifying content", "Event handling", "Creating elements"],
            resources: [
              { title: "JavaScript DOM Manipulation", type: "video", url: "https://www.youtube.com/watch?v=y17RuWkWdn8" },
              { title: "DOM Manipulation Guide", type: "article", url: "https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model/Introduction" },
              { title: "Event Handling Tutorial", type: "tutorial", url: "https://www.freecodecamp.org/news/javascript-addeventlistener-example-code/" }
            ]
          },
          {
            topic: "ES6+ Modern JavaScript",
            subtopics: ["Arrow functions", "Template literals", "Destructuring", "Modules", "Promises"],
            resources: [
              { title: "ES6 Crash Course", type: "video", url: "https://www.youtube.com/watch?v=NCwa_xi0Uuc" },
              { title: "Modern JavaScript Features", type: "article", url: "https://www.freecodecamp.org/news/javascript-es6-es2015-es2017-es2018-es2019-example/" },
              { title: "Promise Tutorial", type: "video", url: "https://www.youtube.com/watch?v=DHvZLI7Db8E" }
            ]
          },
          {
            topic: "Asynchronous JavaScript",
            subtopics: ["Callbacks", "Promises", "Async/await", "Fetch API", "Error handling"],
            resources: [
              { title: "Async JavaScript Tutorial", type: "video", url: "https://www.youtube.com/watch?v=PoRJizFvM7s" },
              { title: "Fetch API Tutorial", type: "article", url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch" },
              { title: "Async/Await Guide", type: "tutorial", url: "https://www.freecodecamp.org/news/javascript-async-await-tutorial-learn-callbacks-promises-async-await-by-making-icecream/" }
            ]
          },
          {
            topic: "JavaScript Projects Practice",
            subtopics: ["Project planning", "Code organization", "Debugging techniques", "Best practices"],
            resources: [
              { title: "Build 5 JavaScript Projects", type: "video", url: "https://www.youtube.com/watch?v=roumWNNMhT0" },
              { title: "JavaScript Debugging Guide", type: "article", url: "https://developer.mozilla.org/en-US/docs/Learn/JavaScript/First_steps/What_went_wrong" },
              { title: "Clean Code JavaScript", type: "article", url: "https://github.com/ryanmcdermott/clean-code-javascript" }
            ]
          }
        ]
      },
      {
        summary: "React.js Frontend Development - Modern component-based architecture",
        miniProject: "Create a weather dashboard app with API integration and dynamic components",
        days: [
          {
            topic: "React Fundamentals",
            subtopics: ["Components", "JSX", "Props", "State", "Event handling"],
            resources: [
              { title: "React Crash Course 2023", type: "video", url: "https://www.youtube.com/watch?v=w7ejDZ8SWv8" },
              { title: "React Official Tutorial", type: "documentation", url: "https://react.dev/learn" },
              { title: "React Components Guide", type: "tutorial", url: "https://www.freecodecamp.org/news/react-components-jsx-props-for-beginners/" }
            ]
          },
          {
            topic: "React Hooks",
            subtopics: ["useState", "useEffect", "Custom hooks", "useContext", "useReducer"],
            resources: [
              { title: "React Hooks Tutorial", type: "video", url: "https://www.youtube.com/watch?v=O6P86uwfdR0" },
              { title: "Hooks at a Glance", type: "documentation", url: "https://react.dev/reference/react" },
              { title: "Custom Hooks Examples", type: "article", url: "https://usehooks.com/" }
            ]
          },
          {
            topic: "State Management",
            subtopics: ["Local state", "Context API", "State lifting", "Redux basics"],
            resources: [
              { title: "React Context API Tutorial", type: "video", url: "https://www.youtube.com/watch?v=35lXWvCuM8o" },
              { title: "Redux Toolkit Tutorial", type: "video", url: "https://www.youtube.com/watch?v=9zySeP5vH9c" },
              { title: "State Management Guide", type: "article", url: "https://www.freecodecamp.org/news/how-to-manage-state-in-your-react-apps/" }
            ]
          },
          {
            topic: "React Router",
            subtopics: ["Routing basics", "Dynamic routes", "Navigation", "Protected routes"],
            resources: [
              { title: "React Router Tutorial", type: "video", url: "https://www.youtube.com/watch?v=Ul3y1LXxzdU" },
              { title: "React Router Documentation", type: "documentation", url: "https://reactrouter.com/en/main" },
              { title: "Protected Routes Guide", type: "article", url: "https://www.freecodecamp.org/news/how-to-create-protected-routes-in-react/" }
            ]
          },
          {
            topic: "React Best Practices",
            subtopics: ["Component optimization", "Error boundaries", "Testing", "Performance"],
            resources: [
              { title: "React Performance Optimization", type: "video", url: "https://www.youtube.com/watch?v=KJP1E-Y-xyo" },
              { title: "React Testing Tutorial", type: "video", url: "https://www.youtube.com/watch?v=3e1GHCA3GP0" },
              { title: "React Best Practices", type: "article", url: "https://www.freecodecamp.org/news/best-practices-for-react/" }
            ]
          }
        ]
      },
      {
        summary: "Node.js Backend Development - Server-side JavaScript and APIs",
        miniProject: "Build a RESTful API for a blog system with authentication and CRUD operations",
        days: [
          {
            topic: "Node.js Fundamentals",
            subtopics: ["Node.js runtime", "Modules", "File system", "Event loop", "NPM"],
            resources: [
              { title: "Node.js Crash Course", type: "video", url: "https://www.youtube.com/watch?v=fBNz5xF-Kx4" },
              { title: "Node.js Documentation", type: "documentation", url: "https://nodejs.org/en/docs/" },
              { title: "Node.js Tutorial", type: "tutorial", url: "https://www.freecodecamp.org/news/get-started-with-nodejs/" }
            ]
          },
          {
            topic: "Express.js Framework",
            subtopics: ["Express setup", "Routing", "Middleware", "Request/Response", "Error handling"],
            resources: [
              { title: "Express.js Crash Course", type: "video", url: "https://www.youtube.com/watch?v=L72fhGm1tfE" },
              { title: "Express.js Guide", type: "documentation", url: "https://expressjs.com/en/guide/routing.html" },
              { title: "Building REST APIs", type: "article", url: "https://www.freecodecamp.org/news/build-consume-and-document-a-rest-api/" }
            ]
          },
          {
            topic: "Database Integration",
            subtopics: ["MongoDB basics", "Mongoose ODM", "Database design", "CRUD operations"],
            resources: [
              { title: "MongoDB Crash Course", type: "video", url: "https://www.youtube.com/watch?v=ExcRbA7fy_A" },
              { title: "Mongoose Tutorial", type: "video", url: "https://www.youtube.com/watch?v=DZBGEVgL2eE" },
              { title: "MongoDB Documentation", type: "documentation", url: "https://docs.mongodb.com/manual/" }
            ]
          },
          {
            topic: "Authentication & Security",
            subtopics: ["JWT tokens", "Password hashing", "Authentication middleware", "CORS", "Security best practices"],
            resources: [
              { title: "JWT Authentication Tutorial", type: "video", url: "https://www.youtube.com/watch?v=mbsmsi7l3r4" },
              { title: "Node.js Security Guide", type: "article", url: "https://blog.risingstack.com/node-js-security-checklist/" },
              { title: "bcrypt Password Hashing", type: "tutorial", url: "https://www.freecodecamp.org/news/how-to-hash-passwords-with-bcrypt-in-nodejs/" }
            ]
          },
          {
            topic: "API Development & Testing",
            subtopics: ["RESTful design", "API documentation", "Testing with Jest", "Postman usage"],
            resources: [
              { title: "REST API Design Best Practices", type: "article", url: "https://www.freecodecamp.org/news/rest-api-design-best-practices-build-a-rest-api/" },
              { title: "API Testing with Jest", type: "video", url: "https://www.youtube.com/watch?v=r5L1XRZaCR0" },
              { title: "Postman API Testing", type: "tutorial", url: "https://www.postman.com/api-platform/" }
            ]
          }
        ]
      }
    ]
  },

  dataScience: {
    defaultTechStack: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'Scikit-learn', 'Jupyter'],
    capstoneProject: "Build an end-to-end machine learning project: data collection, cleaning, exploratory analysis, model development, evaluation, and deployment with a web interface",
    weeks: [
      {
        summary: "Python Programming Fundamentals for Data Science",
        miniProject: "Create a data analysis script that processes CSV files and generates basic statistics",
        days: [
          {
            topic: "Python Basics",
            subtopics: ["Variables and data types", "Control structures", "Functions", "File handling"],
            resources: [
              { title: "Python for Beginners", type: "video", url: "https://www.youtube.com/watch?v=rfscVS0vtbw" },
              { title: "Python Tutorial", type: "documentation", url: "https://docs.python.org/3/tutorial/" },
              { title: "Python Exercises", type: "tutorial", url: "https://www.w3resource.com/python-exercises/" }
            ]
          }
        ]
      }
    ]
  },

  mobileDevelopment: {
    defaultTechStack: ['React Native', 'JavaScript', 'Expo', 'Firebase'],
    capstoneProject: "Develop a cross-platform mobile app with user authentication, real-time data, push notifications, and app store deployment",
    weeks: [
      {
        summary: "Mobile Development Fundamentals with React Native",
        miniProject: "Build a simple calculator app with basic UI components",
        days: [
          {
            topic: "React Native Setup",
            subtopics: ["Development environment", "Expo CLI", "Project structure", "Basic components"],
            resources: [
              { title: "React Native Crash Course", type: "video", url: "https://www.youtube.com/watch?v=0-S5a0eXPoc" },
              { title: "React Native Documentation", type: "documentation", url: "https://reactnative.dev/docs/getting-started" },
              { title: "Expo Tutorial", type: "tutorial", url: "https://docs.expo.dev/tutorial/introduction/" }
            ]
          }
        ]
      }
    ]
  },

  devops: {
    defaultTechStack: ['Docker', 'Kubernetes', 'AWS', 'Jenkins', 'Git'],
    capstoneProject: "Set up a complete CI/CD pipeline with automated testing, containerization, and cloud deployment for a web application",
    weeks: [
      {
        summary: "DevOps Fundamentals and Version Control",
        miniProject: "Create a Dockerized application with automated deployment pipeline",
        days: [
          {
            topic: "Git and Version Control",
            subtopics: ["Git basics", "Branching strategies", "Collaborative workflows", "GitHub Actions"],
            resources: [
              { title: "Git Crash Course", type: "video", url: "https://www.youtube.com/watch?v=SWYqp7iY_Tc" },
              { title: "Git Documentation", type: "documentation", url: "https://git-scm.com/doc" },
              { title: "GitHub Actions Tutorial", type: "tutorial", url: "https://docs.github.com/en/actions/learn-github-actions" }
            ]
          }
        ]
      }
    ]
  }
};

module.exports = courseTemplates;