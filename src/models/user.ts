import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import validator from "validator";
import { getJwtSecret } from "../utils/jwtSecret.ts";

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
      validate: {
        // An empty value is fine: it removes the photo.
        validator: (value: string) =>
          value === "" || validator.isURL(value, { protocols: ["http", "https"], require_protocol: true }),
        message: "Photo URL must start with http:// or https://",
      },
    },
    about: { type: String, trim: true, maxLength: [500, "About is too long"] },
    skills: {
      type: [{ type: String, trim: true, maxLength: [30, "A skill is too long"] }],
      validate: { validator: (list: string[]) => list.length <= 10, message: "Add at most 10 skills" },
    },
    // Goes up when the password changes, so older login tokens stop working.
    tokenVersion: { type: Number, required: true, default: 0 },
  },
  {
    timestamps: true,
    methods: {
      getJWT() {
        return jwt.sign({ _id: this.id, version: this.tokenVersion }, getJwtSecret(), { expiresIn: "7d" });
      },

      validatePassword(passwordInputByUser: string) {
        return bcrypt.compare(passwordInputByUser, this.password);
      },

      // What other users may see. No email.
      toPublicProfile() {
        const { id, firstName, lastName, gender, age, photoUrl, about, skills } = this;
        return { id, firstName, lastName, gender, age, photoUrl, about, skills };
      },

      // What the logged-in user sees about themselves.
      toProfile() {
        const { id, firstName, lastName, email, gender, age, photoUrl, about, skills } = this;
        return { id, firstName, lastName, email, gender, age, photoUrl, about, skills };
      },
    },
  },
);

// The fields toPublicProfile needs, for queries that load other users.
export const PUBLIC_FIELDS = "firstName lastName gender age photoUrl about skills";

const User = mongoose.model("User", userSchema);

// A user as Mongoose returns it: the fields above, plus save(), our methods and so on.
export type UserDocument = InstanceType<typeof User>;

export default User;
