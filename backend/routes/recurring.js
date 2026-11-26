const express = require("express");
const recurringController = require("../controllers/recurring");
const authmiddleware = require("../middleware/authentication");
const router = express.Router();

router.get("/recurring", authmiddleware.authenticate, recurringController.getRecurring);
router.post("/recurring", authmiddleware.authenticate, recurringController.createRecurring);
router.delete("/recurring/:id", authmiddleware.authenticate, recurringController.deleteRecurring);
router.post("/recurring/:id/execute", authmiddleware.authenticate, recurringController.executeRecurring);

module.exports = router;
