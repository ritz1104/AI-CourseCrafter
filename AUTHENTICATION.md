# Authentication Setup Guide

## MongoDB Setup

### Option 1: Local MongoDB Installation
1. **Download MongoDB Community Server**
   - Visit [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - Download and install MongoDB Community Server for Windows

2. **Start MongoDB Service**
   ```bash
   # Start MongoDB service
   net start MongoDB
   
   # Or start manually
   mongod --dbpath C:\data\db
   ```

### Option 2: MongoDB Atlas (Cloud - Recommended)
1. **Create MongoDB Atlas Account**
   - Visit [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create a free account

2. **Create a Cluster**
   - Create a new cluster (M0 Sandbox is free)
   - Create a database user
   - Whitelist your IP address

3. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Update `.env` file:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-coursecrafter
   ```

### Option 3: Run without Database (Development)
The application can run without MongoDB in development mode:
- Authentication features will be disabled
- Course generation will still work
- No course history will be saved

## Testing the Application

1. **Start the backend server:**
   ```bash
   cd server
   npm start
   ```

2. **Start the frontend (in a new terminal):**
   ```bash
   cd client
   npm start
   ```

3. **Test Features:**
   - **Without Authentication**: Generate courses as a guest user
   - **With Authentication**: Register account, login, save course history
   - **Course History**: View and reload previously generated courses

## Environment Variables

Create `server/.env` file:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
MONGODB_URI=mongodb://localhost:27017/ai-coursecrafter
```

## Authentication Features

### For Users:
- **Registration**: Create account with username, email, password
- **Login**: Sign in to access saved courses
- **Course History**: View previously generated courses (last 10)
- **Persistent Sessions**: Stay logged in across browser sessions
- **Guest Mode**: Use without account (core features still available)

### ✅ Current Status:
- **✅ Server Running**: Backend API is operational on port 5000
- **✅ Course Generation**: Working perfectly without database
- **✅ Error Handling**: Graceful degradation when MongoDB is unavailable
- **✅ Authentication Ready**: System prepared for database connection
- **🔄 Database**: Optional - MongoDB not required for basic functionality

### Security Features:
- **JWT Tokens**: Secure authentication with 7-day expiry
- **Password Hashing**: bcryptjs with salt rounds
- **Input Validation**: Server-side validation for all inputs
- **CORS Protection**: Cross-origin request security
- **Optional Auth**: Graceful degradation without database

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `GET /api/auth/courses` - Get user's course history
- `GET /api/auth/courses/:id` - Get specific course

### Course Generation
- `POST /api/generate-course` - Generate new course (saves to history if authenticated)