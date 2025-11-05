import { Request, Response } from "express";
import CountryModel from "../models/Countries";
import ProfileModel from "../models/Profile";
import {
  generateResponse,
  invalidArguments,
  internalServerError,
} from "../utils/responseFormatter";

/**
 * Get all countries for dropdown with optional search
 */
export const getCountriesForDropdown = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    // --- 1. GET QUERY PARAMETERS ---
    const { search } = req.query as {
      search?: string;
    };

    // --- 2. BUILD QUERY ---
    let query = {};
    
    if (search && typeof search === 'string' && search.trim() !== '') {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { code: { $regex: search, $options: 'i' } }
        ]
      };
    }

    // --- 3. FETCH COUNTRIES ---
    const countries = await CountryModel.find(query)
      .select('_id code name')
      .sort({ name: 1 })
      .lean();

    // --- 4. SEND RESPONSE ---
    return res.status(200).send(
      generateResponse("Countries fetched successfully", 200, "success", {
        countries: countries,
        totalCount: countries.length
      })
    );

  } catch (error) {
    // --- 5. ERROR HANDLING ---
    console.error("Fetch countries failed:", error);
    return res.status(500).send(internalServerError());
  }
};