const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-coursecrafter';
    
    const conn = await mongoose.connect(mongoURI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('Error connecting to MongoDB:', error.message);
    
    // For development, continue without database if connection fails
    if (process.env.NODE_ENV === 'development') {
      console.log('Continuing without database in development mode...');
      return;
    }
    
    process.exit(1);
  }
};

module.exports = connectDB;