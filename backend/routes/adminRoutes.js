const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const { updateUserRole } = require("../controller/userController");

router.patch(
    "/users/:id/role",
    authmiddleware,
    authorizedrole("admin"),
    updateUserRole
);

module.exports = router;
