import { Router } from 'express';
import { createIndianWalkin, createOverseasWalkin, searchVisitorById, uploadWalkinPhoto } from '../controllers/registrationController';
import { staffValidation } from '../middlewares/authenticationValidation';
import { upload } from '../middlewares/uploadMiddleware';
import { getStatesForDropdown } from '../controllers/stateController';

export const stateRouter = Router();


stateRouter.get('/dropdown',getStatesForDropdown);
