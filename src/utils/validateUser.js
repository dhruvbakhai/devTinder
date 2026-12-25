const validator = require("validator");
const AppError = require("./AppError");

function validateEmail(email) {
  if (typeof email !== "string" || !validator.isEmail(email.trim())) {
    throw new AppError(400, "Enter a valid email");
  }
}

function validatePassword(password) {
  if (typeof password !== "string" || !validator.isStrongPassword(password)) {
    throw new AppError(
      400,
      "Password needs 8 characters, with an upper case letter, a lower case letter, a number and a symbol",
    );
  }
  // bcrypt reads only the first 72 bytes.
  if (Buffer.byteLength(password) > 72) {
    throw new AppError(400, "Password is too long");
  }
}

module.exports = { validateEmail, validatePassword };
