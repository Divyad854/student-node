require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors());
app.use(express.json());

// -----------------------
// CONNECT MONGODB
// -----------------------
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ DB Error:", err));

// -----------------------
// SCHEMAS
// -----------------------
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
});

const studentSchema = new mongoose.Schema({
  name: String,
  user: String,
});

const User = mongoose.model("User", userSchema);
const Student = mongoose.model("Student", studentSchema);

// -----------------------
// AUTH
// -----------------------
const checkAuth = (req) => req.headers.authorization;

// -----------------------
// REGISTER
// -----------------------
app.post("/register", async (req, res) => {
  const { name, email, password, confirm } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ error: "All fields required" });

  if (password !== confirm)
    return res.status(400).json({ error: "Passwords do not match" });

  const exists = await User.findOne({ email });
  if (exists)
    return res.status(400).json({ error: "User already exists" });

  await User.create({ name, email, password });

  res.json({ message: "Registered successfully" });
});

// -----------------------
// LOGIN
// -----------------------
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email, password });

  if (!user)
    return res.status(401).json({ error: "Invalid credentials" });

  res.json({
    token: email,
    name: user.name
  });
});

// -----------------------
// GET STUDENTS
// -----------------------
app.get("/students", async (req, res) => {
  const user = checkAuth(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const students = await Student.find({ user });
  res.json(students);
});

// -----------------------
// ADD STUDENT
// -----------------------
app.post("/students", async (req, res) => {
  const user = checkAuth(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  const { name } = req.body;

  const student = await Student.create({
    name,
    user
  });

  res.json(student);
});

// -----------------------
// DELETE STUDENT
// -----------------------
app.delete("/students/:id", async (req, res) => {
  const user = checkAuth(req);
  if (!user) return res.status(401).json({ error: "Unauthorized" });

  await Student.deleteOne({
    _id: req.params.id,
    user
  });

  res.json({ message: "Deleted" });
});

// -----------------------
app.listen(process.env.PORT || 5000, () => {
  console.log("🚀 Server running on port 5000");
});