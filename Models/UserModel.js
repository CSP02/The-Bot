const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    uName: {
        type: String,
        required: true
    },
    avatarURL: {
        type: String,
        required: false
    },
    habits:{
        type: [mongoose.Schema.Types.ObjectId],
        ref: "habits"
    },
    gId: {
        type: String,
        unique: true
    },
    email: {
        type: String
    }
});

module.exports = mongoose.model("User",userSchema);