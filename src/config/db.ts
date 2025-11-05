import mongoose from "mongoose";

const mongoDbUri = process.env.MONGO_URI;

const connectDB = async () => {
  try {
    await mongoose.connect(mongoDbUri as string);
    console.log(`MongoDB connected`);
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

export default connectDB;
