import { Request, Response } from "express";
import {
  generateResponse,
  internalServerError,
  invalidArguments,
} from "../utils/responseFormatter";
import RoomCategoriesModel from "../models/RoomCategories";
import { generateUUID } from "../utils/id";
import AshramModel from "../models/Ashrams";
import RoomsModel from "../models/Rooms";

export async function createRoomCategory(
  req: Request,
  res: Response
): Promise<any> {
  try {
    if (!req.body) {
      return res
        .status(400)
        .send(invalidArguments("Missing room category data"));
    }
    const { name, ashramId, tariffs } = req.body as {
      name?: string;
      ashramId?: string;
      tariffs?: Record<string, any>; //{ general: number, allottee: number, donor: number, staff: number
    };
    if (!name || !ashramId) {
      return res
        .status(400)
        .send(
          invalidArguments("Room category name and ashram ID are required")
        );
    }
    const ashramData = await AshramModel.findOne({ _id: ashramId });
    if (!ashramData) {
      return res.status(400).send(invalidArguments("Invalid ashram id"));
    }
    const existingCategory = await RoomCategoriesModel.findOne({
      name: name.trim(),
      ashramId: ashramId,
    });
    if (existingCategory) {
      return res
        .status(400)
        .send(invalidArguments("Room category already exists"));
    }
    const newRoomCategory = new RoomCategoriesModel({
      _id: generateUUID(),
      name: name.trim(),
      ashramId: ashramId,
      tariffs: tariffs || {},
    });
    await newRoomCategory.save();
    return res
      .status(201)
      .send(
        generateResponse("Room category created successfully", 200, "success")
      );
  } catch (error) {
    console.log("error", error);
    return res
      .status(500)
      .send(internalServerError("Unable to create room category"));
  }
}

export async function getRoomCategories(
  req: Request,
  res: Response
): Promise<any> {
  try {
    const data = await RoomCategoriesModel.aggregate([
      { $match: {} },
      {
        $lookup: {
          from: "ashrams", // collection name in MongoDB
          localField: "ashramId", // field in room_categories
          foreignField: "_id", // field in ashrams
          as: "ashram",
        },
      },
      {
        $unwind: {
          path: "$ashram",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          ashramId: 1,
          tariffs: 1,
          ashramName: "$ashram.name",
        },
      },
    ]).exec();
    return res
      .status(200)
      .send(generateResponse("Data fetched", 200, "success", data));
  } catch (error) {
    console.log("error", error);
    return res
      .status(500)
      .send(internalServerError("Unable to fetch room categories"));
  }
}

export async function updateRoomCategory(
  req: Request,
  res: Response
): Promise<any> {
  try {
    if (!req.body) {
      return res
        .status(400)
        .send(invalidArguments("Missing room category data"));
    }
    const { id } = req.params;
    const { name, tariffs } = req.body as {
      name?: string;
      tariffs?: Record<string, any>; //{ general: number, allottee: number, donor: number, staff: number
    };
    if (!id) {
      return res
        .status(400)
        .send(invalidArguments("Room category id is required"));
    }
    const roomCategory = await RoomCategoriesModel.findOne({ _id: id });
    if (!roomCategory) {
      return res.status(404).send(invalidArguments("Room category not found"));
    }
    if (name) {
      const existingCategory = await RoomCategoriesModel.findOne({
        name: name.trim(),
        ashramId: roomCategory.ashramId,
        _id: { $ne: id },
      });
      if (existingCategory) {
        return res
          .status(400)
          .send(invalidArguments("Room category name already exists"));
      }

      roomCategory.name = name.trim();
    }
    if (tariffs) {
      roomCategory.tariffs = tariffs;
    }
    await roomCategory.save();
    return res
      .status(200)
      .send(
        generateResponse("Room category updated successfully", 200, "success")
      );
  } catch (error) {
    console.log("error", error);
    return res
      .status(500)
      .send(internalServerError("Unable to update room category"));
  }
}

export async function getRoomCategoryById(
  req: Request,
  res: Response
): Promise<any> {
  try {
    const { id } = req.params;
    if (!id) {
      return res
        .status(400)
        .send(invalidArguments("Room category id is required"));
    }
    const roomCategory = await RoomCategoriesModel.findOne(
      { _id: id },
      { name: 1, ashramId: 1, tariffs: 1 }
    ).lean();
    if (!roomCategory) {
      return res.status(404).send(invalidArguments("Room category not found"));
    }
    return res
      .status(200)
      .send(generateResponse("Data fetched", 200, "success", roomCategory));
  } catch (error) {
    console.log("error", error);
    return res
      .status(500)
      .send(internalServerError("Unable to fetch room category"));
  }
}

export async function deleteRoomCategory(
  req: Request,
  res: Response
): Promise<any> {
  try {
    const { id } = req.params;
    if (!id)
      return res
        .status(400)
        .send(invalidArguments("Room category id is required"));

    const category = await RoomCategoriesModel.findOne({ _id: id }).lean();
    if (!category)
      return res.status(404).send(invalidArguments("Room category not found"));

    // Prevent deletion if any room exists under this category
    const roomUsingCategory = await RoomsModel.findOne({
      categoryId: id,
    }).lean();
    if (roomUsingCategory) {
      return res
        .status(400)
        .send(
          invalidArguments(
            "Cannot delete room category: one or more rooms reference this category"
          )
        );
    }

    await RoomCategoriesModel.deleteOne({ _id: id });
    return res
      .status(200)
      .send(
        generateResponse("Room category deleted successfully", 200, "success")
      );
  } catch (err) {
    console.error("deleteRoomCategory error", err);
    return res
      .status(500)
      .send(internalServerError("Unable to delete room category"));
  }
}
