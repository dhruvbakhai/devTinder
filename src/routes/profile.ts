import express from "express";
import bcrypt from "bcryptjs";
import { userAuthentication } from "../middlewares/auth.ts";
import User from "../models/user.ts";
import AppError from "../utils/AppError.ts";
import { setLoginCookie } from "../utils/loginCookie.ts";
import { validatePassword } from "../utils/validateUser.ts";

const router = express.Router();

// Email and password are left out on purpose: they have their own rules.
const EDITABLE_FIELDS = ["firstName", "lastName", "gender", "age", "photoUrl", "about", "skills"];

router.get("/", userAuthentication, (req, res) => {
  res.json({ user: req.user.toProfile() });
});

router.patch("/edit", userAuthentication, async (req, res) => {
  const updates = req.body || {};
  const fields = Object.keys(updates);

  if (fields.length === 0) {
    throw new AppError(400, "Send at least one field to change");
  }
  const notAllowed = fields.find((field) => !EDITABLE_FIELDS.includes(field));
  if (notAllowed) {
    throw new AppError(400, `You can't edit ${notAllowed}`);
  }
  if ("skills" in updates && !Array.isArray(updates.skills)) {
    throw new AppError(400, "Skills must be a list");
  }

  // save() runs the rules in the user model, like age 18 or older.
  req.user.set(updates);
  await req.user.save();

  res.json({ user: req.user.toProfile() });
});

router.patch("/password", userAuthentication, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== "string") {
    throw new AppError(400, "Enter your current password");
  }
  validatePassword(newPassword);

  // The password hash is hidden by default, so ask for it here.
  const user = await User.findById(req.user._id).select("+password");
  if (!user) {
    throw new AppError(401, "Please log in again");
  }
  if (!(await user.validatePassword(currentPassword))) {
    // 400, not 401: a 401 tells the app you are logged out.
    throw new AppError(400, "Current password is wrong");
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.tokenVersion += 1; // logs out every other device
  await user.save();

  setLoginCookie(res, user); // keeps this device logged in

  res.json({ message: "Password changed" });
});

export default router;
