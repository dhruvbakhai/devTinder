const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const validator = require("validator");

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
      maxLength: [50, "First name is too long"],
    },
    lastName: { type: String, trim: true, maxLength: [50, "Last name is too long"] },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false keeps the hash out of every query unless we ask for it.
    password: { type: String, required: true, select: false },
    gender: {
      type: String,
      enum: { values: ["male", "female", "other"], message: "Gender must be male, female or other" },
    },
    age: { type: Number, min: [18, "You must be 18 or older"], max: [120, "Enter a real age"] },
    photoUrl: {
      type: String,
      trim: true,
      maxLength: [500, "Photo link is too long"],
      validate: {
        validator: (value) =>
          !value || validator.isURL(value, { protocols: ["https"], require_protocol: true }),
        message: "Photo link must start with https://",
      },
    },
    about: { type: String, trim: true, maxLength: [500, "About is too long"] },
    skills: {
      type: [{ type: String, trim: true, maxLength: [30, "A skill name is too long"] }],
      validate: { validator: (list) => list.length <= 20, message: "Add up to 20 skills" },
    },
    // Goes up when the password changes, so older login tokens stop working.
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true },
);

userSchema.methods.getJWT = function () {
  return jwt.sign({ _id: this.id, version: this.tokenVersion }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

userSchema.methods.validatePassword = function (passwordInputByUser) {
  return bcrypt.compare(passwordInputByUser, this.password);
};

// What other developers can see.
userSchema.methods.toPublicProfile = function () {
  const { id, firstName, lastName, gender, age, photoUrl, about, skills } = this;
  return { id, firstName, lastName, gender, age, photoUrl, about, skills };
};

// What users see about themselves.
userSchema.methods.toProfile = function () {
  return { ...this.toPublicProfile(), email: this.email };
};

module.exports = mongoose.model("User", userSchema);
