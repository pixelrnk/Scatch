
const express = require('express');
const router = express.Router();
const userModel = require('../Models/User-model');
const productSchema = require('../Models/Product-model');
const islogeedin = require('../middlewares/isLogeedIn');

router.get("/", function (req, res) {
    let error = req.flash("error");
    let message = req.flash("message");

    res.render("index", {
        message,
        error,
        loggedin: false
    });
});

router.get('/shop', islogeedin, async function (req, res) {
    try {
        let products = await productSchema.find();
        res.render('shop', { products });
    } catch (err) {
        console.log("Shop Error:", err);
        res.status(500).send(err.message);
    }
});

// Add to Cart Route
router.get('/addtocart/:productid', islogeedin, async (req, res) => {

    console.log("ADD TO CART ROUTE HIT!");

    try {
        console.log("Product ID:", req.params.productid);
        console.log("User ID:", req.user._id);

        let product = await productSchema.findById(req.params.productid);

        if (!product) {
            console.log("Product not found!");
            return res.status(404).send("Product not found");
        }

        let user = await userModel.findById(req.user._id);

        if (!user) {
            console.log("User not found!");
            return res.status(404).send("User not found");
        }

        user.cart.push(product._id);

        await user.save();

        console.log("PRODUCT ADDED SUCCESSFULLY!");
        console.log("Updated Cart:", user.cart);

        return res.redirect('/shop');

    } catch (err) {
        console.log("Add to Cart Error:", err);
        return res.status(500).send(err.message);
    }
});

// Cart Route
router.get('/cart', islogeedin, async (req, res) => {
    try {
        let user = await userModel
            .findById(req.user._id)
            .populate('cart');

        res.render('cart', { products: user.cart });

    } catch (err) {
        console.log("Cart Error:", err);
        res.status(500).send(err.message);
    }
});

router.get('/removefromcart/:productid', islogeedin, async (req, res) => {
    try {
        let user = await userModel.findById(req.user._id);

        let i = user.cart.findIndex(id => id.toString() === req.params.productid);
        if (i > -1) user.cart.splice(i, 1);

        await user.save();
        res.redirect('/cart');
    } catch (err) {
        console.log("Remove Error:", err);
        res.status(500).send(err.message);
    }
});

router.get('/clearcart', islogeedin, async (req, res) => {
    try {
        let user = await userModel.findById(req.user._id);
        user.cart = [];
        await user.save();
        res.redirect('/cart');
    } catch (err) {
        console.log("Clear Error:", err);
        res.status(500).send(err.message);
    }
});

module.exports = router;
