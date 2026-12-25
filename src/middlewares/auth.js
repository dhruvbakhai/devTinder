const jwt = require("jsonwebtoken");
const User = require("../models/user");
const AppError = require("../utils/AppError");

const userAuthentication = async (req, res, next) => {
  const { token } = req.cookies;
  if (!token) {
    throw new AppError(401, "Please log in");
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch (error) {
    throw new AppError(401, "Please log in again");
  }

  const user = await User.findById(decoded._id);
  if (!user || user.tokenVersion !== decoded.version) {
    throw new AppError(401, "Please log in again");
  }

  req.user = user;
  next();
};

module.exports = { userAuthentication };
