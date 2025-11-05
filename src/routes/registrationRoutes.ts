import { Router } from 'express';
import { createIndianWalkin, createOverseasWalkin, searchVisitorById, uploadWalkinPhoto } from '../controllers/registrationController';
import { staffValidation } from '../middlewares/authenticationValidation';
import { upload } from '../middlewares/uploadMiddleware';

export const registrationRouter = Router();

registrationRouter.post(
  '/walk-in/indian', 
  // staffValidation, 
//   upload.array('photos'), 
  createIndianWalkin
);

registrationRouter.post(
  '/walk-in/photo-upload/:profileId',
  staffValidation,
  upload.single('photo'), 
  uploadWalkinPhoto
);

registrationRouter.post(
  '/walk-in/profile-image-upload/',
  staffValidation,
  upload.single('photo'), 
  uploadWalkinPhoto
);

registrationRouter.get(
  '/search-by-id',
  staffValidation,
  searchVisitorById
);

registrationRouter.post(
  '/walk-in/overseas',
  // staffValidation, 
  createOverseasWalkin 
);