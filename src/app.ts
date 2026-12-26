import express from "express";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.ts";
import profileRouter from "./routes/profile.ts";
import requestRouter from "./routes/request.ts";
import userRouter from "./routes/user.ts";
import { notFound, handleError } from "./middlewares/errors.ts";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/", authRouter);
app.use("/profile", profileRouter);
app.use("/request", requestRouter);
app.use("/user", userRouter);

app.use(notFound);
app.use(handleError);

export default app;
