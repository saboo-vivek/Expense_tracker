const express = require("express");
const authmiddleware = require("../middleware/authentication");
const supportController = require("../controllers/support");

const router = express.Router();

router.post("/support", authmiddleware.optionalAuthenticate, supportController.createSupportTicket);
router.get("/support/my-tickets", authmiddleware.authenticate, supportController.getMySupportTickets);

module.exports = router;
