# AI CourseCrafter Deployment

## Production Environment Variables

Set these environment variables in your Render dashboard:

### Required Variables:
- `NODE_ENV=production`
- `MONGODB_URI=your_mongodb_atlas_connection_string`
- `GEMINI_API_KEY=your_google_gemini_api_key`
- `JWT_SECRET=your_jwt_secret_key`

### Optional Variables:
- `CORS_ORIGIN=https://your-app-name.onrender.com`
- `PORT=5001` (automatically set by Render)

## MongoDB Setup

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Add it as MONGODB_URI environment variable

## Google Gemini AI Setup

1. Get your Google Gemini AI API key from Google AI Studio
2. Add it as GEMINI_API_KEY environment variable

## Deployment Steps

1. Push your code to GitHub
2. Connect your GitHub repository to Render
3. Set the build and start commands:
   - Build Command: `npm run render:build`
   - Start Command: `npm run render:start`
4. Add the required environment variables
5. Deploy!