const { rateLimit } = require("express-rate-limit");

// Slows down password guessing. Successful logins are not counted.
const limitFailedLogins = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many failed logins. Try again in 15 minutes." },
});

module.exports = { limitFailedLogins };
