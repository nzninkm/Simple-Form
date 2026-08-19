const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// خواندن داده JSON ارسالی از React
app.use(express.json());

// برای زمانی که فرانت و بک‌اند روی پورت جدا هستند
app.use(cors());

const PORT = process.env.PORT || 5000;

// در Docker این مقدار از docker-compose.yml می‌آید.
// خارج Docker، از localhost استفاده می‌کند.
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/simple-form-db";

// مدل داده‌های کاربر
const userSchema = new mongoose.Schema(
  {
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
      min: 1,
    },
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

// تست اینکه سرور روشن است
app.get("/", (req, res) => {
  res.send("Server is running ✅");
});

// ذخیره اطلاعات فرم در MongoDB
app.post("/api/users", async (req, res) => {
  try {
    const { name, lastName, age } = req.body;

    // اعتبارسنجی اولیه
    if (!name || !lastName || !age) {
      return res.status(400).json({
        message: "نام، نام خانوادگی و سن الزامی هستند.",
      });
    }

    const newUser = new User({
      name,
      lastName,
      age: Number(age),
    });

    const savedUser = await newUser.save();

    return res.status(201).json({
      message: "اطلاعات با موفقیت ذخیره شد ✅",
      user: savedUser,
    });
  } catch (error) {
    console.error("Error saving user:", error);

    return res.status(500).json({
      message: "خطا در ذخیره اطلاعات.",
      error: error.message,
    });
  }
});

// نمایش تمام کاربرها؛ برای تست و مرحله بعدی پروژه
app.get("/api/users", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    return res.status(200).json(users);
  } catch (error) {
    return res.status(500).json({
      message: "خطا در دریافت اطلاعات.",
      error: error.message,
    });
  }
});

// اتصال به دیتابیس و سپس اجرای سرور
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected ✅");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} ✅`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error ❌:", error.message);
  });
