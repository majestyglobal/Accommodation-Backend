import { Request, Response } from "express";
import {
  generateResponse,
  internalServerError,
  invalidArguments,
} from "../utils/responseFormatter";
import StaffsModel from "../models/Staffs";
import { generateUUID } from "../utils/id";
import { hashPassword } from "../utils/bcrypt";
import AshramModel from "../models/Ashrams";

export async function createStaff(req: Request, res: Response): Promise<any> {
  try {
    if (!req.body) {
      return res.status(400).send(invalidArguments("Missing staff data"));
    }
    const { name, phoneNumber, userName, password, ashramId, permissions } =
      req.body as {
        userName?: string;
        password?: string;
        ashramId?: string;
        name?: string;
        phoneNumber?: string;
        permissions?: string[];
      };
    if (!userName || !password || !ashramId || !name) {
      return res.status(400).send(invalidArguments("Missing staff data"));
    }
    const ashramData = await AshramModel.findOne({ _id: ashramId });
    if (!ashramData) {
      return res.status(400).send(invalidArguments("Invalid ashram id"));
    }
    const existingUser = await StaffsModel.findOne({
      userName: userName.trim(),
    });
    if (existingUser) {
      return res.status(400).send(invalidArguments("Username already exists"));
    }
    const newStaff = new StaffsModel({
      _id: generateUUID(),
      userName: userName.trim(),
      password: await hashPassword(password.trim()),
      ashramId: ashramId.trim(),
      name: name.trim(),
      phoneNumber: phoneNumber?.trim() || null,
      permissions: Array.isArray(permissions) ? permissions : [],
    });
    await newStaff.save();
    return res
      .status(201)
      .send(generateResponse("Staff created successfully", 200, "success"));
  } catch (error) {
    console.log("error", error);
    return res.status(500).send(internalServerError("Unable to create staff"));
  }
}

export async function getStaffs(req: Request, res: Response): Promise<any> {
  try {
    const data = await StaffsModel.find(
      {},
      { _id: 1, name: 1, userName: 1, permissions: 1 }
    ).lean();
    return res
      .status(200)
      .send(generateResponse("Data fetched", 200, "success", data));
  } catch (error) {
    console.log("error", error);
    return res
      .status(500)
      .send(internalServerError("Unable to fetch staff data"));
  }
}

export async function updateStaff(req: Request, res: Response): Promise<any> {
  try {
    if (!req.body) {
      return res.status(400).send(invalidArguments("Missing staff data"));
    }
    const { id } = req.params;
    const { name, phoneNumber, password, permissions } = req.body as {
      name?: string;
      phoneNumber?: string;
      password?: string;
      permissions?: string[];
    };
    if (!id) {
      return res.status(400).send(invalidArguments("Staff id is required"));
    }
    const staff = await StaffsModel.findOne({ _id: id });
    if (!staff) {
      return res.status(404).send(invalidArguments("Staff not found"));
    }
    if (name) {
      staff.name = name.trim();
    }
    if (phoneNumber) {
      staff.phoneNumber = phoneNumber.trim();
    }
    if (password) {
      staff.password = await hashPassword(password.trim());
    }
    if (Array.isArray(permissions)) {
      staff.permissions = permissions;
    }
    await staff.save();
    return res
      .status(200)
      .send(generateResponse("Staff updated successfully", 200, "success"));
  } catch (error) {
    console.log("error", error);
    return res.status(500).send(internalServerError("Unable to update staff"));
  }
}

export async function getStaffById(req: Request, res: Response): Promise<any> {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).send(invalidArguments("Staff id is required"));
    }
    const staff = await StaffsModel.findOne(
      { _id: id },
      {
        _id: 1,
        name: 1,
        userName: 1,
        phoneNumber: 1,
        permissions: 1,
        ashramId: 1,
      }
    ).lean();
    if (!staff) {
      return res.status(404).send(invalidArguments("Staff not found"));
    }
    return res
      .status(200)
      .send(generateResponse("Data fetched", 200, "success", staff));
  } catch (error) {
    console.log("error", error);
    return res.status(500).send(internalServerError("Unable to fetch staff"));
  }
}

export async function deleteStaff(req: Request, res: Response): Promise<any> {
  try {
    const { id } = req.params;
    if (!id)
      return res.status(400).send(invalidArguments("Staff id is required"));

    const staff = await StaffsModel.findOne({ _id: id });
    if (!staff)
      return res.status(404).send(invalidArguments("Staff not found"));

    // Optional: add checks here (e.g. if staff has created bills or active sessions)
    // If you have BillsModel and want to block deletion when staff referenced in bills:
    // const billRef = await BillsModel.findOne({ userId: id }).lean();
    // if (billRef) return res.status(400).send(invalidArguments("Cannot delete staff referenced in bills"));

    await StaffsModel.deleteOne({ _id: id });
    return res
      .status(200)
      .send(generateResponse("Staff deleted successfully", 200, "success"));
  } catch (err) {
    console.error("deleteStaff error", err);
    return res.status(500).send(internalServerError("Unable to delete staff"));
  }
}
