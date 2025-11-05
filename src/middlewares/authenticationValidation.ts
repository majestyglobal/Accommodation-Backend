import { NextFunction, Request, Response } from "express";

// Extend the Request interface to include the user property
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

import { generateResponse } from "../utils/responseFormatter";
import { verifyToken } from "../utils/jwt";

export function adminValidation(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = (req?.headers["authorization"] as string) || null;
  if (!token || token.startsWith("Bearer ") === false) {
    return res.status(401).send(generateResponse("Unauthorized", 401, "error"));
  }
  const authToken = token.split(" ")[1];
  if (!authToken) {
    return res.status(401).send(generateResponse("Unauthorized", 401, "error"));
  }
  const data = verifyToken(authToken);
  if (!data || !data?.role || data?.role !== "superadmin") {
    return res
      .status(403)
      .send(generateResponse("User forbidden", 403, "error"));
  }
  req.user = data;
  next();
}

export function staffValidation(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = (req?.headers["authorization"] as string) || null;
  if (!token || token.startsWith("Bearer ") === false) {
    return res.status(401).send(generateResponse("Unauthorized", 401, "error"));
  }

  const authToken = token.split(" ")[1];
  if (!authToken) {
    return res.status(401).send(generateResponse("Unauthorized", 401, "error"));
  }

  try {
    const data = verifyToken(authToken); 
    
    if (!data || !data?.role || !["staff", "superadmin"].includes(data.role)) {
      return res
        .status(403)
        .send(generateResponse("User forbidden", 403, "error"));
    }

    req.user = data;
    next();
  } catch (error) {
    return res.status(401).send(generateResponse("Unauthorized: Invalid token", 401, "error"));
  }
}