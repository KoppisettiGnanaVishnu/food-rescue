const crypto = require("crypto");
const mongoose = require("mongoose");
const FoodListing = require("../models/FoodListing");
const { findOrganisation } = require("./organisationController");
const { httpError } = require("../middleware/errorHandler");

// Donor posts food. The location is copied from the donor.
async function createListing(req, res) {
  const { donorId, foodName, meals, safeUntil } = req.body || {};
  const donor = await findOrganisation(donorId, "donor");

  if (!(new Date(safeUntil) > new Date())) {
    throw httpError(400, "Safe until must be a future time");
  }

  const listing = await FoodListing.create({
    donor: donor._id,
    foodName,
    meals,
    safeUntil,
    location: { type: "Point", coordinates: donor.location.coordinates },
  });
  res.status(201).json(listing);
}

// NGO sees available food within 25 km, nearest first.
async function getNearbyListings(req, res) {
  const ngo = await findOrganisation(req.query.ngoId, "ngo");

  const listings = await FoodListing.aggregate([
    {
      $geoNear: {
        near: { type: "Point", coordinates: ngo.location.coordinates },
        distanceField: "distanceKm",
        distanceMultiplier: 0.001, // metres to kilometres
        maxDistance: 25000,
        query: { status: "available", safeUntil: { $gt: new Date() } },
      },
    },
    { $unset: "pickupCode" },
  ]);

  await FoodListing.populate(listings, { path: "donor", select: "name phone" });
  res.json(listings);
}

// All posts of one donor, or all claims of one NGO.
async function getMyListings(req, res) {
  const { donorId, ngoId } = req.query;
  let query;

  if (donorId) {
    const donor = await findOrganisation(donorId, "donor");
    query = FoodListing.find({ donor: donor._id });
  } else {
    const ngo = await findOrganisation(ngoId, "ngo");
    query = FoodListing.find({ claimedBy: ngo._id }).select("+pickupCode");
  }

  const listings = await query
    .sort("-createdAt")
    .populate("donor claimedBy", "name phone");
  res.json(listings);
}

// Checking and updating happen in one database step,
// so two NGOs can never claim the same food.
async function claimListing(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, "Invalid listing id");
  const ngo = await findOrganisation((req.body || {}).ngoId, "ngo");

  const listing = await FoodListing.findOneAndUpdate(
    { _id: req.params.id, status: "available", safeUntil: { $gt: new Date() } },
    {
      status: "claimed",
      claimedBy: ngo._id,
      pickupCode: String(crypto.randomInt(1000, 10000)),
    },
    { returnDocument: "after" }
  ).select("+pickupCode");

  if (!listing) throw httpError(409, "This food is already claimed or no longer available");
  res.json(listing);
}

// Donor enters the NGO's code when handing over the food.
async function collectListing(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, "Invalid listing id");
  const { donorId, code } = req.body || {};
  const donor = await findOrganisation(donorId, "donor");

  const listing = await FoodListing.findOneAndUpdate(
    {
      _id: req.params.id,
      donor: donor._id,
      status: "claimed",
      pickupCode: String(code),
      safeUntil: { $gt: new Date() },
    },
    { status: "collected" },
    { returnDocument: "after" }
  );

  if (!listing) throw httpError(400, "Wrong code, or this food can't be collected");
  res.json(listing);
}

async function getStats(req, res) {
  const [saved] = await FoodListing.aggregate([
    { $match: { status: "collected" } },
    { $group: { _id: null, meals: { $sum: "$meals" }, pickups: { $sum: 1 } } },
  ]);
  res.json({ mealsSaved: saved?.meals || 0, pickups: saved?.pickups || 0 });
}

module.exports = {
  createListing,
  getNearbyListings,
  getMyListings,
  claimListing,
  collectListing,
  getStats,
};
