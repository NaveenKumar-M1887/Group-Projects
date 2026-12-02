const express=require("express")
const router=express.Router();
const {registerUser,loginUser,getusers}=require("../controller/userController")
router.post("/register",registerUser);
router.post("/login",loginUser);
router.post("/getusers",getusers);
module.exports=router;