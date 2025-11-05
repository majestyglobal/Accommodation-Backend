import { Request, Response } from "express";
import StateModel from "../models/States";
import {
  generateResponse,
  invalidArguments,
  internalServerError,
} from "../utils/responseFormatter";

/**
 * Get all countries for dropdown with optional search
 */
export const getStatesForDropdown = async (
  req: Request,
  res: Response
): Promise<any> => {
  try {
    console.log("🔹 States endpoint called - Starting...");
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
    const states = await StateModel.find(query)
      .select('_id name code countryCode')
      .sort({ name: 1 })
      .lean();

    // --- 4. SEND RESPONSE ---
    return res.status(200).send(
      generateResponse("States fetched successfully", 200, "success", {
        states: states,
        totalCount: states?.length
      })
    );

  } catch (error) {
    // --- 5. ERROR HANDLING ---
    console.error("Fetch countries failed:", error);
    return res.status(500).send(internalServerError());
  }
};