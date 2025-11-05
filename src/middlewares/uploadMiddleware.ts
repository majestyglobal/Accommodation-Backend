import multer from 'multer';
import fs from 'fs';
import { generateUniqueFilename } from '../utils/idHelpers';
import { Request } from 'express';

// Create a helper just for this


// Define where to save the files
const uploadDir = './uploads/profiles';

// Ensure the directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb) => {
    cb(null, uploadDir); // Save files to './uploads/profiles'
  },
  filename: (req: Request, file: Express.Multer.File, cb) => {
    cb(null, generateUniqueFilename(file.originalname)); // Use a unique name
  }
});

// Filter for image files
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!') as any, false);
  }
};

// Export the configured middleware
export const upload = multer({ 
  storage: storage, 
  fileFilter: fileFilter,
  limits: { fileSize: 1024 * 1024 * 5 } // 5MB limit
});