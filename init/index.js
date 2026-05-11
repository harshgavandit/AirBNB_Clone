const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

const MONGO_URL = process.env.MONGO_URL || "mongodb+srv://hgavand22it_db_user:hgavand22it@airbnb.ywmz9vg.mongodb.net/?retryWrites=true&w=majority";

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
  await Listing.deleteMany({});
  initData.data.map((obj) => {
    obj.owner = "64a9c3b3d1c2e8f4a1b2c3d4"; // Replace with actual user ID
  });
  await Listing.insertMany(initData.data);
  console.log("data was initialized");
};

initDB();