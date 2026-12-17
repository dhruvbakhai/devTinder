const express = require("express");
const { connectDB } = require("./config/database");
const User = require("./models/user");
const { validateUser } = require("./utils/validateUser");
const app = express();
const cookieParser = require("cookie-parser");
const bcrypt = require("bcryptjs");

const { userAuthentication } = require("./middlewares/auth");
const PORT = 7777;

app.use(express.json());
app.use(cookieParser());

app.post("/signup", async (req, res) => {
  try {
    if (validateUser(req.body)) {
      const passwordHash = await bcrypt.hash(req.body.password, 10);
      const user = new User({ ...req.body, password: passwordHash });
      await user.save();
      res.send("User created successfully");
    }
  } catch (error) {
    console.error(error);
    res.status(400).send(error?.message);
  }
});

app.post("/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email });

  if (!user) {
    throw new Error("Invalid Credentials");
  }

  const isPasswordValid = await user.validatePassword(req.body.password);

  if (!isPasswordValid) {
    throw new Error("Invalid Credentials");
  }

  const token = await user.getJWT();

  res.cookie("token", token);
  res.send("Login Successful!!");
});

app.get("/profile", userAuthentication, (req, res) => {
  try {
    res.send(req.user);
  } catch (error) {}
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}...`);
  });
});
