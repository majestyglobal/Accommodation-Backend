import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET || 'abc123def456' ;

export const generateToken = (payload: object): string => {
  return jwt.sign(payload, secret);
};

export const verifyToken = (token: string): any => {
  return jwt.verify(token, secret);
};