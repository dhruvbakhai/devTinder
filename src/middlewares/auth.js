const jwt = require("jsonwebtoken");
const User = require("../models/user");

const userAuthentication = async (req, res, next) => {
  try {
    const { token } = req.cookies;
    if (!token) {
      throw new Error("Token Not Found!");
    }
    const decodedObj = await jwt.verify(token, "DevTinder");
    const user = await User.findOne({ _id: decodedObj._id });
    req.user = user;
    if (!user) {
      throw new Error("Invalid token");
    }

    next();
  } catch (error) {
    console.error(error);
    throw new Error(error.message);
  }
};

module.exports = { userAuthentication };
