const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/sighup" , async (req , res)=>{
    try{
        const{email , password} = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        //here 10 = salt rounds security level
        const user = new User({
            email,
            password: hashedPassword
        });
        await user.save();

        res.status(201).json({ message: "User registered successfully" });
    }catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

router.post("/login" , async (req, res) =>{
    try{
        const {email , password} = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        const token = jwt.sign({ Id: user._id} ,
                        process.env.JWT_SECRET,
                        { expiresIn: "1h" } //token expires in 1 hour
                        );
        
        res.json({ token });

    }catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

router.get("/profile", authMiddleware, async (req, res) =>{
    try{
        const user = await User.findById(req.user.id).select("-password");
        res.json(user);
    }catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.export = router;