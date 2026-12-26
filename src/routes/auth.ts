import express, { type CookieOptions } from "express";
import bcrypt from "bcryptjs";
import User from "../models/user.ts";
import AppError from "../utils/AppError.ts";
import { isDuplicateKeyError } from "../utils/isDuplicateKeyError.ts";
import { validateEmail, validatePassword } from "../utils/validateUser.ts";

const router = express.Router();

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

// Same options to set and to clear the cookie, or the browser keeps it.
const cookieOptions: CookieOptions = {
  httpOnly: true, // JavaScript in the browser can't read it
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production", // HTTPS only when live
};

router.post("/signup", async (req, res) => {
  // Pick only the fields we allow, so nobody can save extra ones.
  const { firstName, lastName, email, password, gender, age } = req.body || {};
  validateEmail(email);
  validatePassword(password);

  const passwordHash = await bcrypt.hash(password, 10);
  const user = new User({ firstName, lastName, email, password: passwordHash, gender, age });

  try {
    await user.save();
  } catch (error) {
    // 11000 means the unique email index refused a second account.
    if (isDuplicateKeyError(error)) {
      throw new AppError(409, "This email already has an account");
    }
    throw error;
  }

  res.status(201).json({ user: user.toProfile() });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string") {
    throw new AppError(400, "Enter your email and password");
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+password");
  const isPasswordValid = user && (await user.validatePassword(password));
  // Same message for both, so nobody learns which emails have accounts.
  if (!isPasswordValid) {
    throw new AppError(401, "Wrong email or password");
  }

  res.cookie("token", user.getJWT(), { ...cookieOptions, maxAge: SEVEN_DAYS });
  res.json({ user: user.toProfile() });
});

router.post("/logout", (_req, res) => {
  res.clearCookie("token", cookieOptions);
  res.json({ message: "Logged out" });
});

export default router;
