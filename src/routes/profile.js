const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const AppError = require("../utils/AppError");
const { userAuthentication } = require("../middlewares/auth");
const { validatePassword } = require("../utils/validateUser");
const { setLoginCookie } = require("../utils/loginCookie");

const router = express.Router();

const EDITABLE_FIELDS = [
  "firstName",
  "lastName",
  "gender",
  "age",
  "photoUrl",
  "about",
  "skills",
];

router.use(userAuthentication);

router.get("/", (req, res) => {
  res.json({ user: req.user.toProfile() });
});

router.patch("/", async (req, res) => {
  const changes = req.body || {};
  const fields = Object.keys(changes);
  if (fields.length === 0) {
    throw new AppError(400, "Send at least one field to change");
  }

  const notAllowed = fields.filter((field) => !EDITABLE_FIELDS.includes(field));
  if (notAllowed.length > 0) {
    throw new AppError(400, `You can't change: ${notAllowed.join(", ")}`);
  }

  req.user.set(changes);
  await req.user.save(); // runs the checks in the user schema
  res.json({ user: req.user.toProfile() });
});

router.patch("/password", async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== "string") {
    throw new AppError(400, "Enter your current password");
  }
  validatePassword(newPassword);

  const user = await User.findById(req.user.id).select("+password");
  if (!(await user.validatePassword(currentPassword))) {
    throw new AppError(400, "Current password is wrong");
  }

  user.password = await bcrypt.hash(newPassword, 10);
  user.tokenVersion += 1; // logs out every other device
  await user.save();

  setLoginCookie(res, user); // keeps this device logged in
  res.json({ message: "Password changed" });
});

module.exports = router;
