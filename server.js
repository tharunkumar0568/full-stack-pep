const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect("mongodb://127.0.0.1:27017/taskdb", {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

// User Schema
const userSchema = new mongoose.Schema({
    username: String,
    password: String
});

// Task Schema
const taskSchema = new mongoose.Schema({
    userId: mongoose.Schema.Types.ObjectId,
    task: String,
    status: { type: String, default: "pending" }
});

const User = mongoose.model("User", userSchema);
const Task = mongoose.model("Task", taskSchema);

// ✅ Register
app.post("/register", async (req, res) => {
    const { username, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword });
    await newUser.save();
    res.json({ message: "User Registered!" });
});

// ✅ Login
app.post("/login", async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id }, "secretkey");
    res.json({ message: "Login successful", token });
});

// ✅ Assign Task
app.post("/task", async (req, res) => {
    const { userId, task } = req.body;
    const newTask = new Task({ userId, task });
    await newTask.save();
    res.json({ message: "Task assigned" });
});

// ✅ Get User Tasks
app.get("/tasks/:userId", async (req, res) => {
    const tasks = await Task.find({ userId: req.params.userId });
    res.json(tasks);
});

// Start Server
app.listen(5000, () => console.log("Server running on port 5000"));
