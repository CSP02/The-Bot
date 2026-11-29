const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const User = require("./Models/UserModel.js");
const Habit = require("./Models/habitModel.js");

const server = express();
server.use(express.json());
server.use(express.static(path.join(__dirname, "Static")));
// server.use("/api")

mongoose.connect(process.env.MONGOPATH);
const database = mongoose.connection;

database.on("error", error => {
    console.error(error);
});

database.once("connected", () => {
    console.log("Database connected");
});

server.post("/api/signup", async (req, res) => {
    const userDetails = req.body;
    try {
        const user = new User(userDetails);
        await user.save();

        return await res.send({ success: true, user: user });
    } catch (e) {
        console.error(e);
    }
});

server.post("/api/search_user", async (req, res) => {
    const userDetails = req.body;
    try {
        const user = await User.findOne({
            gId: userDetails.gId,
        });

        if (user === null) return await res.send({ exists: false });
        return await res.send({ exists: true, user: user });
    } catch (e) {
        console.error(e);
    }
});

server.post("/api/create_habit", async (req, res) => {
    const habitTitle = req.body.title;
    const habitUserId = req.body.user._id;

    const habitDetails = {
        title: habitTitle,
        author: habitUserId
    }

    const habit = new Habit(habitDetails);
    await habit.save();

    return res.send({ habit: habit });
});

server.get("/api/get_habits", async (req, res) => {
    const habits = await Habit.find({
        author: req.query.uid
    });

    return res.send({ habits: habits });
});

server.post("/api/store_journal", async (req, res) => {
    const habitProData = req.body;
    const habitIds = habitProData.habits;
    const habitDayIndex = habitProData.habitDayIndex;

    [...habitIds].forEach(async (habitId, i) => {
        const habitDb = await Habit.findById(habitId);
        habitDb.progress = habitProData.habitDayIndex[i];

        await habitDb.save();
    });
})

server.listen("3000", () => {
    console.log("server started at port 3000");
}); 