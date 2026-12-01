require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Otp = require("./models/Otp");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Database:", mongoose.connection.name);
    console.log("NODE_ENV:", process.env.NODE_ENV || "(not set)");

    const users = await User.find({}, "email isVerified");
    console.log("Users found:", users.length);
    users.forEach((u) => console.log(" -", u.email, "| verified:", u.isVerified));

    const otps = await Otp.find({}, "email purpose expiresAt");
    console.log("OTPs found:", otps.length);
    otps.forEach((o) =>
      console.log(" -", o.email, "|", o.purpose, "| expires:", o.expiresAt.toLocaleTimeString())
    );

    process.exit(0);
  } catch (e) {
    console.error(e.name, e.message);
    process.exit(1);
  }
})();