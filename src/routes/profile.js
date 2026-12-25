const express = require("express");
const { userAuthentication } = require("../middlewares/auth");

const router = express.Router();

router.get("/", userAuthentication, (req, res) => {
  res.json({ user: req.user.toProfile() });
});

module.exports = router;
