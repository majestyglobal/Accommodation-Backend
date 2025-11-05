import { Router } from 'express';
import { createIndianWalkin, createOverseasWalkin, searchVisitorById, uploadWalkinPhoto } from '../controllers/registrationController';
import { staffValidation } from '../middlewares/authenticationValidation';
import { upload } from '../middlewares/uploadMiddleware';
import { getCountriesForDropdown } from '../controllers/countryController';

export const countryRouter = Router();


countryRouter.get('/dropdown', getCountriesForDropdown);