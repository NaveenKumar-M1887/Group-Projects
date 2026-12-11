const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const { getAdminDashboard, getUserDashboard } = require("../controller/dashboardController");

router.get("/admin", authmiddleware, authorizedrole("admin"), getAdminDashboard);
router.get("/user", authmiddleware, authorizedrole("user"), getUserDashboard);

module.exports = router;
