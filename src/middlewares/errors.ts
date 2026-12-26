import type { ErrorRequestHandler, RequestHandler } from "express";
import mongoose from "mongoose";
import AppError from "../utils/AppError.ts";

const notFound: RequestHandler = (_req, _res, next) => {
  next(new AppError(404, "Route not found"));
};

// Express knows this is an error handler because it has 4 parameters.
const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({ message: error.message });
    return;
  }

  // Mongoose found a wrong value, like an age below 18.
  if (error instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(error.errors).map((item) =>
      item.name === "CastError" ? `${item.path} has a wrong value` : item.message,
    );
    res.status(400).json({ message: messages.join(". ") });
    return;
  }

  // express.json() could not read the body.
  if (error.type === "entity.parse.failed") {
    res.status(400).json({ message: "The request body is not valid JSON" });
    return;
  }
  if (error.type === "entity.too.large") {
    res.status(413).json({ message: "The request body is too large" });
    return;
  }

  // Anything else is our bug. Log it, but don't show the details.
  console.error(error);
  res.status(500).json({ message: "Something went wrong" });
};

export { notFound, handleError };
