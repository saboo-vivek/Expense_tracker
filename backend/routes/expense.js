const express = require("express");
const expenseController = require("../controllers/expense");
const authmiddleware = require("../middleware/authentication");
const router = express.Router();

router.get(
   "/pastentries",
   authmiddleware.authenticate,
   expenseController.getAll
);

router.get(
   "/expenses",
   authmiddleware.authenticate,
   expenseController.getAll
);

router.get(
   "/expenses/analytics",
   authmiddleware.authenticate,
   authmiddleware.checkPremium,
   expenseController.getAnalyticsSummary
);

router.post(
   "/addexpense",
   authmiddleware.authenticate,
   expenseController.postAddExpense
);

router.delete(
   "/deletexpense/:id",
   authmiddleware.authenticate,
   expenseController.delExpense
);

router.put(
   "/update/:id",
   authmiddleware.authenticate,
   expenseController.updateExpense
);

module.exports = router;
