// jshint esversion:6
const express = require("express");
const bodyParser = require("body-parser");
const ejs = require("ejs");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const app = express();

app.use(express.static("public"));
app.set("view engine", "ejs");
app.use(bodyParser.urlencoded({ extended: true }));

// ✅ MongoDB Connect
mongoose
  .connect("mongodb://127.0.0.1:27017/userDB")
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log(err));

// ✅ Schema
const userSchema = new mongoose.Schema({
  email: String,
  password: String
});

// ❌ REMOVE these (mongoose-encryption not used)
// const secret = "Thisisourlittlesecret";
// userSchema.plugin(encrypt, { secret: secret });

// ✅ Model (NO "new")
const User = mongoose.model("User", userSchema);

// ---------- ROUTES ----------

// Home
app.get("/", function (req, res) {
  res.render("home");
});

// Login
app.get("/login", function (req, res) {
  res.render("login");
});

// Login POST
app.post("/login", async function (req, res) {
  try {
    const username = req.body.username;
    const password = req.body.password;

    const foundUser = await User.findOne({ email: username });
    if (!foundUser) return res.send("User not found");

    const isMatch = await bcrypt.compare(password, foundUser.password);
    if (isMatch) return res.render("secrets");

    return res.send("Wrong password");
  } catch (err) {
    console.log(err);
    res.send("Login error");
  }
});

// Register
app.get("/register", function (req, res) {
  res.render("register");
});

// Register POST
app.post("/register", async function (req, res) {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    await User.create({
      email: req.body.username,
      password: hashedPassword
    });

    res.render("secrets");
  } catch (err) {
    console.log(err);
    res.send("Register error");
  }
});

// ✅ Server Start
app.listen(3000, function () {
  console.log("Server started on port 3000");
});