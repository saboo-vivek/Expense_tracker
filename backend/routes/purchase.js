const express = require("express");
const authmiddleware = require("../middleware/authentication");
const purchaseController = require("../controllers/purchase");

const router = express.Router();

router.get("/purchase/premium", authmiddleware.authenticate, purchaseController.purchasepremium);
router.post("/purchase/webhook", purchaseController.webhookHandler);
router.post("/purchase/updatetransactionstatus", authmiddleware.authenticate, purchaseController.updatetransactionstatus);
router.get("/purchase/orders", authmiddleware.authenticate, purchaseController.getOrderHistory);

module.exports = router;
