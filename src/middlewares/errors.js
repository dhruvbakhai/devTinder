const AppError = require("../utils/AppError");

function notFound(req, res, next) {
  next(new AppError(404, "Route not found"));
}

// Express knows this is an error handler because it has 4 parameters.
function handleError(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.status).json({ message: error.message });
  }

  // Mongoose found a wrong value, like an age below 18.
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((item) =>
      item.name === "CastError" ? `${item.path} has a wrong value` : item.message,
    );
    return res.status(400).json({ message: messages.join(". ") });
  }

  // express.json() could not read the body.
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "The request body is not valid JSON" });
  }
  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "The request body is too large" });
  }

  // Anything else is our bug. Log it, but don't show the details.
  console.error(error);
  res.status(500).json({ message: "Something went wrong" });
}

module.exports = { notFound, handleError };
