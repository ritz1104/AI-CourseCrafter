# 🎓 AI CourseCrafter

An AI-powered course generation application that creates personalized learning roadmaps based on your goals, skill level, and time commitment.

## ✨ Features

- **Personalized Learning Paths**: Generate custom courses based on your specific goals
- **User Authentication**: Create accounts, save course history, and access courses anywhere
- **Flexible Duration**: Support for weeks or months-based learning plans
- **Skill Level Adaptation**: Content adjusted for beginner, intermediate, or advanced learners
- **Tech Stack Flexibility**: Choose your preferred technologies or let AI suggest them
- **Rich Resources**: Curated free learning materials (videos, documentation, articles, hands-on exercises)
- **Project-Based Learning**: Weekly mini-projects and a comprehensive capstone project
- **Course History**: Save and revisit your learning roadmaps (authenticated users)
- **Guest Mode**: Use without creating an account (limited features)
- **JSON Export**: Download your complete learning roadmap as structured JSON

## 🚀 Quick Start

### Prerequisites

- Node.js (v18+ recommended)
- MongoDB (local installation or MongoDB Atlas)
- Google AI API key

### Development Setup

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/ai-coursecrafter.git
   cd ai-coursecrafter
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install

   # Install server dependencies
   cd server
   npm install

   # Install client dependencies
   cd ../client
   npm install
   ```

3. **Setup MongoDB (Optional - for authentication features)**
   
   **Option A: MongoDB Atlas (Recommended)**
   - Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create a cluster and get connection string
   - Update `server/.env` with your connection string
   
   **Option B: Local MongoDB**
   - Install MongoDB Community Server
   - Start MongoDB service
   - Use default connection: `mongodb://localhost:27017/ai-coursecrafter`
   
   **Option C: Skip MongoDB**
   - App will run in guest-only mode
   - Authentication features will be disabled

4. **Configure environment variables**
   Create `server/.env` file:
   ```env
   PORT=5000
   NODE_ENV=development
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   MONGODB_URI=mongodb://localhost:27017/ai-coursecrafter
   ```

5. **Start the application**
   ```bash
   # From the root directory
   npm start
   ```

   This will start both the backend server (port 5000) and React frontend (port 3000).

> **Note**: See [AUTHENTICATION.md](./AUTHENTICATION.md) for detailed authentication setup guide.

## 🏗️ Project Structure

```
ai-coursecrafter/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── CourseForm.js
│   │   │   ├── CourseDisplay.js
│   │   │   └── *.css
│   │   ├── App.js
│   │   └── App.css
│   └── package.json
├── server/                 # Node.js backend
│   ├── index.js           # Main server file
│   ├── courseGenerator.js # Core course generation logic
│   ├── templates.js       # Course templates for different domains
│   ├── .env              # Environment variables
│   └── package.json
├── .github/
│   └── copilot-instructions.md
├── package.json           # Root package with scripts
└── README.md
```

## 🎯 How It Works

### 1. User Input
The application collects the following information:
- **Learning Goal**: What you want to learn (e.g., "Learn full-stack web development")
- **Skill Level**: beginner, intermediate, or advanced
- **Duration**: How long you want to spend learning (e.g., "8 weeks", "3 months")
- **Daily Time**: How much time you can dedicate per day (e.g., "2 hours")
- **Tech Stack** (Optional): Preferred technologies (e.g., React, Python, MongoDB)

### 2. Course Generation
The AI algorithm:
- Analyzes your goal to select the appropriate learning domain
- Chooses relevant tech stack if not specified
- Creates a week-by-week breakdown with daily tasks
- Selects appropriate resources based on skill level
- Designs mini-projects and a capstone project
- Adjusts content difficulty and pacing

### 3. Output Format
The generated course follows this strict JSON structure:

```json
{
  "goal": "Learn full-stack web development",
  "skillLevel": "beginner",
  "duration": "8 weeks",
  "dailyTime": "2 hours",
  "techStack": ["HTML", "CSS", "JavaScript", "React", "Node.js"],
  "weeks": [
    {
      "weekNumber": 1,
      "summary": "HTML & CSS Fundamentals",
      "days": [
        {
          "dayNumber": 1,
          "topic": "HTML Structure and Semantics",
          "subtopics": ["HTML5 elements", "Document structure"],
          "resources": [
            {
              "title": "HTML Crash Course",
              "type": "video",
              "url": "https://youtube.com/watch?v=example"
            }
          ]
        }
      ],
      "miniProject": "Create a responsive portfolio website"
    }
  ],
  "finalCapstoneProject": "Build a full-stack e-commerce application"
}
```

## 🛠️ API Endpoints

### Course Generation
#### POST /api/generate-course
Generates a personalized learning course. Saves to user history if authenticated.

**Request Body:**
```json
{
  "goal": "Learn data science",
  "skillLevel": "beginner",
  "duration": "12 weeks",
  "dailyTime": "3 hours",
  "techStack": ["Python", "Pandas", "Scikit-learn"]
}
```

**Response:**
Returns a complete course JSON structure as shown above.

### Authentication
#### POST /api/auth/register
Register a new user account.

**Request Body:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "securepassword"
}
```

#### POST /api/auth/login
Login with existing credentials.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

#### GET /api/auth/me
Get current authenticated user information.

**Headers:**
```
Authorization: Bearer <jwt_token>
```

#### GET /api/auth/courses
Get user's course history (last 10 courses).

#### GET /api/auth/courses/:courseId
Get a specific course by ID.

### Health Check
#### GET /api/health
Health check endpoint to verify server status.

## 🎨 Supported Learning Domains

- **Web Development**: HTML, CSS, JavaScript, React, Node.js, Express
- **Data Science**: Python, Pandas, NumPy, Matplotlib, Scikit-learn
- **Mobile Development**: React Native, JavaScript, Expo
- **DevOps**: Docker, Kubernetes, AWS, Jenkins, Git

## 🔧 Development

### Running in Development Mode

```bash
# Start backend only
cd server
npm run dev

# Start frontend only
cd client
npm start

# Start both (from root)
npm run dev
```

### Environment Variables

Create a `.env` file in the `server` directory:

```env
PORT=5000
NODE_ENV=development
```

## 🚀 Deployment

### Backend Deployment (Railway/Heroku)
1. Deploy the `server` directory
2. Set environment variables
3. Ensure the build script runs `npm install`

### Frontend Deployment (Vercel/Netlify)
## 🚀 Deployment

### Render Deployment (Recommended)

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Create Render Account** and connect your GitHub repository

3. **Set Build & Start Commands**:
   - **Build Command**: `npm run render:build`
   - **Start Command**: `npm run render:start`

4. **Set Environment Variables**:
   ```
   NODE_ENV=production
   MONGODB_URI=your_mongodb_atlas_connection_string
   GOOGLE_AI_API_KEY=your_google_ai_api_key
   JWT_SECRET=your_secure_jwt_secret
   ```

5. **Deploy** and access your app at `https://your-app-name.onrender.com`

### MongoDB Atlas Setup

1. Create account at [MongoDB Atlas](https://mongodb.com/atlas)
2. Create a new cluster (free tier available)
3. Create a database user
4. Get connection string and add to `MONGODB_URI`

### Google AI API Setup

1. Visit [Google AI Studio](https://aistudio.google.com/)
2. Generate an API key
3. Add to `GOOGLE_AI_API_KEY` environment variable

### Manual Deployment

For other platforms:
1. Build the React app: `cd client && npm run build`
2. Deploy the `client/dist` directory with your backend
3. Configure API base URL for production

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Free learning resources from various platforms
- Open-source community for inspiration
- Educational content creators for quality materials

## 📞 Support

If you have any questions or need help, please:
- Open an issue on GitHub
- Contact the development team

---

**Built with ❤️ for learners everywhere**