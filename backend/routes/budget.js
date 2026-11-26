const express = require("express");
const budgetController = require("../controllers/budget");
const authmiddleware = require("../middleware/authentication");
const router = express.Router();

router.get("/budgets", authmiddleware.authenticate, budgetController.getBudgets);
router.get("/budgets/status", authmiddleware.authenticate, budgetController.getBudgetStatus);
router.post("/budgets", authmiddleware.authenticate, budgetController.setBudget);
router.post("/budget", authmiddleware.authenticate, budgetController.setBudget);
router.delete("/budgets/:id", authmiddleware.authenticate, budgetController.deleteBudget);
router.delete("/budget/:id", authmiddleware.authenticate, budgetController.deleteBudget);

module.exports = router;
