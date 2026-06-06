import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const connStr = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/querybridge';
    const conn = await mongoose.connect(connStr);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Do not crash the process in development if MongoDB is not running, 
    // to allow testing of non-persistent features.
    console.warn('Proceeding without persistent MongoDB connection. History/sessions will not be saved.');
  }
};

export default connectDB;
