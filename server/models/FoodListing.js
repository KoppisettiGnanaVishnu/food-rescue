const mongoose = require("mongoose");

const orgRef = { type: mongoose.Schema.Types.ObjectId, ref: "Organisation" };

const foodListingSchema = new mongoose.Schema(
  {
    donor: { ...orgRef, required: true },
    foodName: { type: String, required: true, trim: true },
    meals: { type: Number, required: true, min: 1 },
    safeUntil: { type: Date, required: true },
    status: {
      type: String,
      enum: ["available", "claimed", "collected", "expired"],
      default: "available",
    },
    claimedBy: { ...orgRef, default: null },
    pickupCode: { type: String, select: false },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true },
    },
  },
  { timestamps: true }
);

foodListingSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("FoodListing", foodListingSchema);