const mongoose = require("mongoose");

const connectToMongoDB = async () => {
  try {
    await mongoose.connect(process.env.DBPath);
    console.log("MongoDB Database Connected.");
  } catch (error) {
    console.error("MongoDB Connection Error : " + error.message);
    process.exit(1);
  }
};

module.exports = connectToMongoDB;
