import { Router } from "express";
import {
  createStaff,
  deleteStaff,
  getStaffById,
  getStaffs,
  updateStaff,
} from "../controllers/staffController";
import { adminValidation } from "../middlewares/authenticationValidation";

export const staffRouter = Router();

staffRouter.post("/", adminValidation, createStaff);
staffRouter.get("/", adminValidation, getStaffs);
staffRouter.put("/:id", adminValidation, updateStaff);
staffRouter.get("/:id", adminValidation, getStaffById);
staffRouter.delete("/:id", adminValidation, deleteStaff);
