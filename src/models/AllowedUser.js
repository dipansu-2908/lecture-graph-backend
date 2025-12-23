const mongoose = require("mongoose");

const allowedUserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  role: {
    type: String,
    default: "student",
  },
  firstLogin: {
    type: Boolean,
    default: true,
  },
});

module.exports = mongoose.model("AllowedUser", allowedUserSchema);
