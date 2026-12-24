const mongoose = require("mongoose");
const Organisation = require("../models/Organisation");
const { httpError } = require("../middleware/errorHandler");

// Finds a donor or NGO by id, or stops with a clear error.
async function findOrganisation(id, type) {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, `Valid ${type} id is required`);
  const organisation = await Organisation.findOne({ _id: id, type });
  if (!organisation) throw httpError(404, `${type} not found`);
  return organisation;
}

async function createOrganisation(req, res) {
  const { name, type, phone, latitude, longitude } = req.body || {};
  const lat = parseFloat(latitude);
  const lng = parseFloat(longitude);

  if (!(lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180)) {
    throw httpError(400, "Valid latitude and longitude are required");
  }

  const organisation = await Organisation.create({
    name,
    type,
    phone,
    location: { type: "Point", coordinates: [lng, lat] },
  });
  res.status(201).json(organisation);
}

async function getOrganisations(req, res) {
  const { type } = req.query;
  const filter = ["donor", "ngo"].includes(type) ? { type } : {};
  res.json(await Organisation.find(filter).sort("name"));
}

module.exports = { findOrganisation, createOrganisation, getOrganisations };
