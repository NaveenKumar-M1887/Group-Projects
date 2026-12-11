const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const {
    getTeams,
    getMyTeams,
    getTeamById,
    createTeam,
    updateTeam,
    archiveTeam,
} = require("../controller/teamController");

router.get("/my", authmiddleware, authorizedrole("user"), getMyTeams);
router.get("/", authmiddleware, authorizedrole("admin"), getTeams);
router.get("/:id", authmiddleware, getTeamById);
router.post("/", authmiddleware, authorizedrole("admin"), createTeam);
router.patch("/:id", authmiddleware, authorizedrole("admin"), updateTeam);
router.delete("/:id", authmiddleware, authorizedrole("admin"), archiveTeam);

module.exports = router;
