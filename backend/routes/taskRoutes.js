const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    updateOwnTaskStatus,
    deleteTask,
} = require("../controller/taskController");

router.get("/", authmiddleware, getTasks);
router.get("/:id", authmiddleware, getTaskById);
router.post("/", authmiddleware, authorizedrole("admin"), createTask);
router.patch("/:id/status", authmiddleware, authorizedrole("user"), updateOwnTaskStatus);
router.patch("/:id", authmiddleware, authorizedrole("admin"), updateTask);
router.delete("/:id", authmiddleware, authorizedrole("admin"), deleteTask);

module.exports = router;
