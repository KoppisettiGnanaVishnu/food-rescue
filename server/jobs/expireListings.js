const FoodListing = require("../models/FoodListing");

// Marks food as expired once its safe time has passed.
module.exports = async function expireListings() {
  try {
    await FoodListing.updateMany(
      { status: { $in: ["available", "claimed"] }, safeUntil: { $lte: new Date() } },
      { status: "expired" }
    );
  } catch (err) {
    console.error("Expiry job failed:", err.message);
  }
};
