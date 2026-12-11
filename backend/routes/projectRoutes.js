const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const {
    getProjects,
    getMyProjects,
    getProjectById,
    createProject,
    updateProject,
    archiveProject,
} = require("../controller/projectController");

router.get("/my", authmiddleware, authorizedrole("user"), getMyProjects);
router.get("/", authmiddleware, authorizedrole("admin"), getProjects);
router.get("/:id", authmiddleware, getProjectById);
router.post("/", authmiddleware, authorizedrole("admin"), createProject);
router.patch("/:id", authmiddleware, authorizedrole("admin"), updateProject);
router.delete("/:id", authmiddleware, authorizedrole("admin"), archiveProject);

module.exports = router;
