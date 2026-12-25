const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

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
  },
  { timestamps: true },
);

userSchema.methods.getJWT = function () {
  return jwt.sign({ _id: this.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

userSchema.methods.validatePassword = function (passwordInputByUser) {
  return bcrypt.compare(passwordInputByUser, this.password);
};

// The only user fields that leave the API.
userSchema.methods.toProfile = function () {
  const { id, firstName, lastName, email, gender, age } = this;
  return { id, firstName, lastName, email, gender, age };
};

module.exports = mongoose.model("User", userSchema);
