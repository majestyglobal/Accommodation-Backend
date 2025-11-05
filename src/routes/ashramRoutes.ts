import { Router } from "express";
import {
  createAshram,
  deleteAshram,
  getAshramById,
  getAshrams,
  updateAshram,
} from "../controllers/ashramController";
import { adminValidation } from "../middlewares/authenticationValidation";

export const ashramRouter = Router();

ashramRouter.post("/", adminValidation, createAshram);
ashramRouter.get("/", adminValidation, getAshrams);
ashramRouter.put("/:id", adminValidation, updateAshram);
ashramRouter.get("/:id", adminValidation, getAshramById);
ashramRouter.delete("/:id", adminValidation, deleteAshram);
