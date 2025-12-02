#!/bin/bash

echo "🔧 Starting AI CourseCrafter build process..."

# Install root dependencies
echo "📦 Installing root dependencies..."
npm install || exit 1

# Install server dependencies  
echo "📦 Installing server dependencies..."
cd server && npm install || exit 1

# Install client dependencies and build
echo "📦 Installing client dependencies..."
cd ../client && npm install || exit 1

echo "🏗️ Building client application..."
npm run build || exit 1

echo "✅ Build completed successfully!"
echo "🚀 Ready to start server..."