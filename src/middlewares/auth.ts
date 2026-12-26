import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import User, { type UserDocument } from "../models/user.ts";
import AppError from "../utils/AppError.ts";
import { getJwtSecret } from "../utils/jwtSecret.ts";

// Adds "user" to the type of every Express request.
// It is only filled in on routes that use userAuthentication.
declare global {
  namespace Express {
    interface Request {
      user: UserDocument;
    }
  }
}

const userAuthentication: RequestHandler = async (req, _res, next) => {
  const { token } = req.cookies;
  if (!token) {
    throw new AppError(401, "Please log in");
  }

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] });
  } catch {
    throw new AppError(401, "Please log in again");
  }

  if (typeof decoded === "string") {
    throw new AppError(401, "Please log in again");
  }

  const user = await User.findById(decoded._id);
  // An old version means the password was changed after this login.
  if (!user || user.tokenVersion !== decoded.version) {
    throw new AppError(401, "Please log in again");
  }

  req.user = user;
  next();
};

export { userAuthentication };
