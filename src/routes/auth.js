const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const AppError = require("../utils/AppError");
const { validateEmail, validatePassword } = require("../utils/validateUser");

const router = express.Router();

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;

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
    if (error.code === 11000) {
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

  res.cookie("token", user.getJWT(), {
    httpOnly: true, // JavaScript in the browser can't read it
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production", // HTTPS only when live
    maxAge: SEVEN_DAYS,
  });
  res.json({ user: user.toProfile() });
});

module.exports = router;
