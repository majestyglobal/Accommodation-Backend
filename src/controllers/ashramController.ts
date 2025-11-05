import { Request, Response } from "express";
import AshramModel from "../models/Ashrams";
import {
  generateResponse,
  internalServerError,
  invalidArguments,
} from "../utils/responseFormatter";
import { generateUUID } from "../utils/id";
import RoomsModel from "../models/Rooms";
import RoomCategoriesModel from "../models/RoomCategories";
import StaffsModel from "../models/Staffs";

export async function getAshrams(req: Request, res: Response): Promise<any> {
  try {
    const ashram = await AshramModel.find(
      {},
      { _id: 1, name: 1, location: 1 }
    ).lean();
    return res
      .status(200)
      .send(generateResponse("Data fetched", 200, "success", ashram));
  } catch (error) {
    console.log("error", error);
    return res
      .status(500)
      .send(internalServerError("Unable to fetch ashram data"));
  }
}

export async function createAshram(req: Request, res: Response): Promise<any> {
  try {
    if (!req.body) {
      return res.status(400).send(invalidArguments("Missing ashram data"));
    }
    const { name, location } = req.body as {
      name?: string;
      location?: string;
    };
    if (!name) {
      return res.status(400).send(invalidArguments("Ashram name is required"));
    }
    const newAshram = new AshramModel({
      _id: generateUUID(),
      name: name.trim(),
      location: location?.trim() || "",
      active: true,
    });
    await newAshram.save();
    return res
      .status(201)
      .send(generateResponse("Ashram created successfully", 200, "success"));
  } catch (error) {
    return res.status(500).send(internalServerError("Unable to create ashram"));
  }
}

export async function updateAshram(req: Request, res: Response): Promise<any> {
  try {
    if (!req.body) {
      return res.status(400).send(invalidArguments("Missing ashram data"));
    }
    const { id } = req.params;
    const { name, location } = req.body as {
      name?: string;
      location?: string;
    };
    if (!id) {
      return res.status(400).send(invalidArguments("Ashram id is required"));
    }
    const ashram = await AshramModel.findOne({ _id: id });
    if (!ashram) {
      return res.status(404).send(invalidArguments("Ashram not found"));
    }
    if (name) {
      ashram.name = name.trim();
    }
    if (location) {
      ashram.location = location.trim();
    }
    await ashram.save();
    return res
      .status(200)
      .send(generateResponse("Ashram updated successfully", 200, "success"));
  } catch (error) {
    return res.status(500).send(internalServerError("Unable to update ashram"));
  }
}

export async function getAshramById(req: Request, res: Response): Promise<any> {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).send(invalidArguments("Ashram id is required"));
    }
    const ashram = await AshramModel.findOne(
      { _id: id },
      { _id: 1, name: 1, location: 1 }
    ).lean();
    if (!ashram) {
      return res.status(404).send(invalidArguments("Ashram not found"));
    }
    return res
      .status(200)
      .send(generateResponse("Data fetched", 200, "success", ashram));
  } catch (error) {
    return res.status(500).send(internalServerError("Unable to fetch ashram"));
  }
}

/* ---------------- Delete Ashram ---------------- */
export async function deleteAshram(req: Request, res: Response): Promise<any> {
  try {
    const { id } = req.params;
    if (!id)
      return res.status(400).send(invalidArguments("Ashram id is required"));

    const ashram = await AshramModel.findOne({ _id: id }).lean();
    if (!ashram)
      return res.status(404).send(invalidArguments("Ashram not found"));

    // Block deletion if dependent data exists
    const roomExists = await RoomsModel.findOne({ ashramId: id }).lean();
    if (roomExists) {
      return res
        .status(400)
        .send(
          invalidArguments(
            "Cannot delete ashram: one or more rooms exist for this ashram"
          )
        );
    }

    const categoryExists = await RoomCategoriesModel.findOne({
      ashramId: id,
    }).lean();
    if (categoryExists) {
      return res
        .status(400)
        .send(
          invalidArguments(
            "Cannot delete ashram: one or more room categories exist for this ashram"
          )
        );
    }

    const staffExists = await StaffsModel.findOne({ ashramId: id }).lean();
    if (staffExists) {
      return res
        .status(400)
        .send(
          invalidArguments(
            "Cannot delete ashram: one or more staff members exist for this ashram"
          )
        );
    }

    // If you have other dependent collections (Bookings, Bills, Registrations), similarly check and block.

    await AshramModel.deleteOne({ _id: id });
    return res
      .status(200)
      .send(generateResponse("Ashram deleted successfully", 200, "success"));
  } catch (err) {
    console.error("deleteAshram error", err);
    return res.status(500).send(internalServerError("Unable to delete ashram"));
  }
}
