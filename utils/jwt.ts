import jwt, { SignOptions } from "jsonwebtoken";
import ms from "ms";
import { JWT_ACCESS_EXPIRES, JWT_ACCESS_SECRET } from "./constants";

interface JwtPayload {
  userId: string;
  role: string;
}

const accessTokenOptions: SignOptions = {
  expiresIn: JWT_ACCESS_EXPIRES as ms.StringValue,
};

export const generateAccessToken = (user: {
  id: string;
  role: string;
}): string => {
  const secret = JWT_ACCESS_SECRET;

  if (!secret) throw new Error("JWT_ACCESS_SECRET is not defined");

  const payload: JwtPayload = {
    userId: user.id,
    role: user.role,
  };

  return jwt.sign(payload, secret, accessTokenOptions);
};
