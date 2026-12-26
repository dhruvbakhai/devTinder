import validator from "validator";
import AppError from "./AppError.ts";

// Request values are "unknown" until checked. "asserts" tells TypeScript that
// the value is a string once the function returns.
function validateEmail(email: unknown): asserts email is string {
  if (typeof email !== "string" || !validator.isEmail(email.trim())) {
    throw new AppError(400, "Enter a valid email");
  }
}

function validatePassword(password: unknown): asserts password is string {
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

export { validateEmail, validatePassword };
