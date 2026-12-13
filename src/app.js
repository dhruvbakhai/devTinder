const express = require("express");

const app = express();
const PORT = 7777;

// app.use() matches by PREFIX and for every HTTP method:
// "/test" also handles /test/1 and /test/abc, but not /test123.
//
// ORDER MATTERS: Express checks routes from top to bottom, and the first
// handler that sends a response wins. So "/hello/2" must come before "/hello".
// Try swapping them: /hello/2 will then reply with the "/hello" message.
app.use("/hello/2", (req, res) => {
  res.send("Hello 2 from the server!");
});

app.use("/hello", (req, res) => {
  res.send("Hello hello hello!");
});

app.use("/test", (req, res) => {
  res.send("Test route is working!");
});

// "/" is a prefix of every path, so this catches everything not matched above,
// including /xyz. Move it to the top and it will swallow all the other routes.
app.use("/", (req, res) => {
  res.send("Welcome to the Dev Tinder dashboard!");
});

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}...`);
});
