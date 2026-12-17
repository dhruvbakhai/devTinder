const mongoose = require("mongoose");
const { Schema } = mongoose;
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const userSchema = new Schema({
  firstName: { type: String, required: true },
  lastName: String,
  email: { type: String, required: true },
  password: { type: String, required: true },
  gender: String,
  age: Number,
});

userSchema.methods.getJWT = async function () {
  const user = this;
  return await jwt.sign({ _id: user.id }, "DevTinder");
};

userSchema.methods.validatePassword = async function (passwordInputByUser) {
  const user = this;
  return await bcrypt.compare(passwordInputByUser, user.password);
};

module.exports = mongoose.model("User", userSchema);
