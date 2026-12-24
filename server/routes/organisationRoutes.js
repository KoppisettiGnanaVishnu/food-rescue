const router = require("express").Router();
const controller = require("../controllers/organisationController");

router.post("/", controller.createOrganisation);
router.get("/", controller.getOrganisations);

module.exports = router;
