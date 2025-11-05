import { Request, Response } from "express";
import {
  generateResponse,
  internalServerError,
  invalidArguments,
} from "../utils/responseFormatter";
import AdminModel from "../models/Admin";
import { comparePassword } from "../utils/bcrypt";
import { generateToken } from "../utils/jwt";
import StaffsModel from "../models/Staffs";

type UserType = "admin" | "staff" | "user";

const modelMap: Record<UserType, any> = {
  admin: AdminModel,
  staff: StaffsModel,
  user: null,
};

export async function login(req: Request, res: Response): Promise<any> {
  try {
    if (!req.body) {
      return res.status(400).send(invalidArguments("Missing credentials"));
    }
    const { userName, password, userType } = req.body as {
      userName?: string;
      password?: string;
      userType?: string;
    };
    if (!userName || !password || !userType) {
      return res.status(400).send(invalidArguments("Missing credentials"));
    }

    if (!["admin", "staff", "user"].includes(userType)) {
      return res.status(400).send(invalidArguments("Invalid user type"));
    }

    const model = modelMap[userType as UserType];
    if (!model) {
      return res.status(400).send(invalidArguments("Invalid user type"));
    }
    const normalizedUserName = userName.trim();

    const user = await model.findOne({ userName: normalizedUserName }).lean();
    if (!user) {
      // generic error to avoid user enumeration
      return res.status(401).send(invalidArguments("Invalid credentials"));
    }

    const passwordMatches = await comparePassword(password, user.password);
    if (!passwordMatches) {
      return res.status(401).send(invalidArguments("Invalid credentials"));
    }

    const claims = {
      id: user._id,
      role: userType === "admin" ? "superadmin" : userType,
      ashramId: user.ashramId || null,
    };

    const token = generateToken(claims);

    res
      .status(200)
      .send(
        generateResponse("Logged in successfully", 200, "success", { token })
      );
  } catch (err) {
    console.log("admin login error", err);
    res.status(500).send(internalServerError("Login failed, Try again later"));
  }
}
