const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

router.post("/login", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const user = await User.findOne({ email, active: true });

    if (!user) {
      return res.status(401).json({
        message: "Email not registered. Please contact admin.",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // ... inside the try block, after generating the token ...

    return res.status(200).json({
      message: "Login successful",
      token,
      firstLogin: user.firstLogin,
      // FIX: Send ALL the user data, not just email/role
      user: {
        name: user.name,          // <--- Add this
        email: user.email,
        degree: user.degree,      // <--- Add this
        branch: user.branch,      // <--- Add this
        semester: user.semester,  // <--- Add this
        role: user.role,
      },
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
