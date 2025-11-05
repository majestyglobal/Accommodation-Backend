import { Router } from "express";
import {
  createRoom,
  getRooms,
  getRoomById,
  updateRoom,
  deleteRoom,
} from "../controllers/roomController";
import { adminValidation } from "../middlewares/authenticationValidation";

export const roomRouter = Router();

roomRouter.post("/", adminValidation, createRoom);
roomRouter.get("/", adminValidation, getRooms);
roomRouter.get("/:id", adminValidation, getRoomById);
roomRouter.put("/:id", adminValidation, updateRoom);
roomRouter.delete("/:id", adminValidation, deleteRoom);
