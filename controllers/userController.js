const userModel = require("../models/userModel");
const generateToken = require('../utils/generateToken');

const loginController = async(req, res) => {
    try {
        const {email, password} = req.body;
        const user = await userModel.findOne({email, password});
        if(!user){
            return res.status(401).json({
                success: false,
                message: "Wrong credentials"
            });
        }
        res.status(200).json({
            success: true,
            message: "User logged in successfully",
            token: generateToken(user._id),
            user
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            error
        });
    }
};

const registerController = async(req, res) => {
    try {
        const {name, email, password} = req.body;
        const user = await userModel.findOne({email});
        if(user){
            return res.status(409).json({
                success: false,
                message: "This email is associated with an existing account"
            });
        }
        const { valid, message } = validateDetails(name, email, password);
        if (!valid) {
            return res.status(422).json({
                success: false,
                message
            });
        }
        const newUser=new userModel(req.body);
        await newUser.save();
        res.status(201).json({
            success: true,
            message: "User registered successfully"
        })

    } catch (error) {
        res.status(400).json({
            success: false,
            error
        });
    }
};

function validateDetails(name, email, password) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || name.trim().length < 3) {
        return { valid: false, message: "Name must be at least 3 characters long" };
    }
    if (!email || !emailRegex.test(email)) {
        return { valid: false, message: "Invalid email address" };
    }
    if (!password || password.length < 3) {
        return { valid: false, message: "Password must be at least 3 characters long" };
    }
    return { valid: true };
}

module.exports = {loginController, registerController}