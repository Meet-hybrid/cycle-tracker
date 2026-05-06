const express = require("express");
const protect = require("../middleware/auth");  

const router = express.Router();

router.get("/profile", protect, (req, res) => {
  res.status(200).json({
    message: "You are logged in",
    user: req.user,             
  });
});

module.exports = router;