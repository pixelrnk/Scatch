
const mongoose = require('mongoose');

const UserSchema = mongoose.Schema({
    fullname: String,
    email: String,
    password: String,
    contact: Number,

    cart: {
        type: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "productSchema"
        }],
        default: []
    },

    orders: {
        type: Array,
        default: []
    },

    picture: String
});

module.exports = mongoose.model("userModel", UserSchema);
