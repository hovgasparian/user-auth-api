import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_ACCESS_SECRET } from "../utils/constants";
import User from "../models/User";
import { StatusCodes } from "http-status-codes";

interface JwtPayload {
  userId: string;
  role: string;
}

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res
      .status(401)
      .json({ success: false, message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_ACCESS_SECRET!) as JwtPayload;

    const user = await User.findByPk(decoded.userId, {
      attributes: ["id", "role", "isBlocked", "isActive"],
    });

    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User not found" });
    }

    if (user.isBlocked) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: "Your account has been blocked. Please contact administrator.",
      });
    }

    if (!user.isActive) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: "Your account is deactivated.",
      });
    }

    req.user = {
      id: user.id,
      role: user.role,
    };

    next();
  } catch (err) {
    console.error("JWT Error:", err);
    return res
      .status(StatusCodes.UNAUTHORIZED)
      .json({ success: false, message: "Invalid token" });
  }
};
