import type { CookieOptions, Response } from "express";
import type { UserDocument } from "../models/user.ts";

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

// Same options to set and to clear the cookie, or the browser keeps it.
const cookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production", // HTTPS only when live
};

export function setLoginCookie(res: Response, user: UserDocument) {
  res.cookie("token", user.getJWT(), { ...cookieOptions, maxAge: SEVEN_DAYS });
}

export function clearLoginCookie(res: Response) {
  res.clearCookie("token", cookieOptions);
}
