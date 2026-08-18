const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  age: {
    type: Number,
    required: true,
  },
});
const User = mongoose.model("User", userSchema);
app.post("/api/users", async (req, res) => {
  try {
    const { name, lastName, age } = req.body;

    if (!name || !lastName || !age) {
      return res.status(400).json({
        message: "همه فیلدها الزامی هستند",
      });
    }

    const newUser = new User({
      name,
      lastName,
      age,
    });

    await newUser.save();

    res.status(201).json({
      message: "اطلاعات با موفقیت ذخیره شد",
      user: newUser,
    });
  } catch (error) {
    res.status(500).json({
      message: "خطا در ذخیره اطلاعات",
      error: error.message,
    });
  }
});
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((err) => {
    console.log("DB connection error:", err);
  });
