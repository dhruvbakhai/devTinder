const express = require("express");
const cookieParser = require("cookie-parser");
const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const connectionsRouter = require("./routes/connections");
const feedRouter = require("./routes/feed");
const { notFound, handleError } = require("./middlewares/errors");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/", authRouter);
app.use("/profile", profileRouter);
app.use("/", connectionsRouter);
app.use("/feed", feedRouter);

app.use(notFound);
app.use(handleError);

module.exports = app;
