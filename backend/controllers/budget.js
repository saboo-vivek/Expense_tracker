const BudgetService = require("../services/budgetService");

exports.getBudgets = async (req, res, next) => {
   try {
      const budgets = await BudgetService.getBudgets(req.user._id);
      return res.status(200).json({ success: true, budgets });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message, success: false });
      }
      return next(error);
   }
};

exports.setBudget = async (req, res, next) => {
   try {
      const { category, amount, period } = req.body;
      const budget = await BudgetService.setBudget(req.user._id, { category, amount, period });
      return res.status(200).json({ success: true, budget });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message, success: false });
      }
      return next(error);
   }
};

exports.deleteBudget = async (req, res, next) => {
   try {
      const { id } = req.params;
      await BudgetService.deleteBudget(req.user._id, id);
      return res.status(200).json({ success: true, message: "Budget deleted successfully" });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message, success: false });
      }
      return next(error);
   }
};

exports.getBudgetStatus = async (req, res, next) => {
   try {
      const status = await BudgetService.getBudgetStatus(req.user._id);
      return res.status(200).json({ success: true, status });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message, success: false });
      }
      return next(error);
   }
};
