const router = require("express").Router();
const controller = require("../controllers/listingController");

router.post("/", controller.createListing);
router.get("/", controller.getMyListings);
router.get("/nearby", controller.getNearbyListings);
router.get("/stats", controller.getStats);
router.patch("/:id/claim", controller.claimListing);
router.patch("/:id/collect", controller.collectListing);

module.exports = router;
