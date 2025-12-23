require("dotenv").config();
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const mongoose = require("mongoose");
const User = require("./src/models/User");

const CSV_FILE = path.join(__dirname, "users.csv");

console.log("🔥 User import script started");

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ DB connection failed", err);
    process.exit(1);
  });

const users = [];

// helper: safe access
const get = (row, key) =>
  row[key] || row[`${key} `] || row[key.toUpperCase()] || null;

fs.createReadStream(CSV_FILE)
  .pipe(csv({ mapHeaders: ({ header }) => header.trim() }))
  .on("data", (row) => {
    try {
      const email = get(row, "email");
      const degree = get(row, "degree");
      const branch = get(row, "branch");
      const semester = get(row, "semester");

      if (!email || !degree || !branch || !semester) {
        console.warn("⚠️ Skipping invalid row:", row);
        return;
      }

      users.push({
        email: email.trim().toLowerCase(),
        name: get(row, "name")?.trim() || deriveNameFromEmail(email),
        degree: degree.trim(),
        branch: branch.trim(),
        semester: Number(semester),
        role: get(row, "role")?.trim() || "student",
      });
    } catch (err) {
      console.warn("⚠️ Row error:", row);
    }
  })
  .on("end", async () => {
    if (users.length === 0) {
      console.log("⚠️ No valid users found in CSV");
      process.exit(0);
    }

    for (const user of users) {
      await User.updateOne(
        { email: user.email },
        { $set: user },
        { upsert: true }
      );
    }

    console.log(`✅ ${users.length} users imported/updated`);
    process.exit(0);
  });

function deriveNameFromEmail(email) {
  const base = email.split("@")[0].replace(/\d+/g, "");
  return base
    .split(".")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}
