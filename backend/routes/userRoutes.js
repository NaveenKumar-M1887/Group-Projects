const express = require("express");
const router = express.Router();
const {
    getusers,
    getuserbyId,
    updateuserprofile,
    changePassword,
    uploadProfilePhoto,
    getProfilePhoto,
} = require("../controller/userController");
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const upload = require("../middleware/uploadmiddleware");

router.get("/getusers", authmiddleware, authorizedrole("admin"), getusers);
router.get(["/getuserbyid", "/me"], authmiddleware, getuserbyId);
router.patch(["/updateuser", "/me"], authmiddleware, updateuserprofile);
router.patch("/password", authmiddleware, changePassword);

router.post(
    "/upload-profile-photo",
    authmiddleware,
    upload.single("profilePhoto"),
    uploadProfilePhoto
);

router.get("/get-profile-photo", authmiddleware, getProfilePhoto);

module.exports = router;
