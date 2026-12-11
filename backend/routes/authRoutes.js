const express = require("express")
const router = express.Router();
const { registerUser, loginuser } = require("../controller/authController");
const limiter = require("../middleware/ratelimitmiddleware");

router.post("/register", limiter.authLimiter, registerUser);
router.post("/login", limiter.authLimiter, loginuser);
module.exports = router;
