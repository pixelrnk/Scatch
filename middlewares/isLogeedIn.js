const jwt = require('jsonwebtoken');
const userModel = require('../Models/User-model');
require('dotenv').config();

module.exports = async (req, res, next) => {

    if (!req.cookies.token) {
        req.flash("error", "You need to login first");
        return res.status(401).redirect('/');
    }

    console.log("Token found");

    try {
        let decoded = jwt.verify(
            req.cookies.token,
            process.env.JWT_KEY
        );

        let userDB = await userModel.findOne({ _id: decoded.id });

        if (!userDB) {
            req.flash("error", "User not found. Please login again.");
            return res.status(401).redirect('/');
        }

        req.user = userDB;

        console.log("User authenticated:", userDB._id);

        return next();

    } catch (err) {
        console.log("Authentication Error:", err.message);

        req.flash("error", "Please login again.");
        return res.status(401).redirect('/');
    }
};