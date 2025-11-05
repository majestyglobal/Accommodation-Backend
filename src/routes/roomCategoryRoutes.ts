import { Router } from "express";
import { adminValidation } from "../middlewares/authenticationValidation";
import {
  createRoomCategory,
  deleteRoomCategory,
  getRoomCategories,
  getRoomCategoryById,
  updateRoomCategory,
} from "../controllers/roomCategoryController";

export const roomCategoryRouter = Router();

roomCategoryRouter.post("/", adminValidation, createRoomCategory);
roomCategoryRouter.get("/", adminValidation, getRoomCategories);
roomCategoryRouter.put("/:id", adminValidation, updateRoomCategory);
roomCategoryRouter.get("/:id", adminValidation, getRoomCategoryById);
roomCategoryRouter.delete("/:id", adminValidation, deleteRoomCategory);
