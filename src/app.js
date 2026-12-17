const express = require("express");
const { connectDB } = require("./config/database");
const User = require("./models/user");
const app = express();
const PORT = 7777;

app.post("/signup", (req, res) => {
  const user = new User({
    firstName: "Dhruv",
    lastName: "Bakhai",
    email: "test@gmail.com",
    gender: "male",
    age: 25,
  });
  user.save();
  res.send("User created successfully");
  // res
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}...`);
  });
});
