require("dotenv").config();
console.log("🔥 import script started");

const fs = require("fs");
const csv = require("csv-parser");
const mongoose = require("mongoose");
const AllowedUser = require("./src/models/AllowedUser");

async function importCSV() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ MongoDB connected");

  const users = [];

  fs.createReadStream(__dirname + "/allowed_users.csv")
    .pipe(csv())
    .on("data", (row) => {
      // 👇 SAFETY CHECK
      if (!row.email) {
        console.warn("⚠️ Skipping row (no email):", row);
        return;
      }

      console.log("📄 CSV ROW:", row);

      users.push({
        email: row.email.trim().toLowerCase(),
        role: row.role?.trim() || "student",
        firstLogin: row.firstLogin === "true",
      });
    })
    .on("end", async () => {
      console.log("✅ CSV read complete");

      if (users.length === 0) {
        console.log("⚠️ No valid users found in CSV");
        mongoose.disconnect();
        return;
      }

      try {
        const result = await AllowedUser.insertMany(users, { ordered: false });
        console.log(`🔥 Inserted ${result.length} users`);
      } catch (err) {
        console.error("⚠️ Insert error (duplicates are OK):", err.message);
      } finally {
        mongoose.disconnect();
      }
    });
}

importCSV();
