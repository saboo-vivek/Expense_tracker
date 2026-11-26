const ExpenseService = require("../services/expenseService");

exports.getAll = async (req, res, next) => {
   try {
      const result = await ExpenseService.getExpenses(req.user._id, req.query);
      if (result.paginated) {
         return res.status(200).json({
            data: result.data,
            pagination: result.pagination,
         });
      }
      return res.status(200).json(result.data);
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message });
      }
      return next(error);
   }
};

exports.postAddExpense = async (req, res, next) => {
   try {
      const { price, description, category } = req.body;
      const expense = await ExpenseService.createExpense(req.user._id, { price, description, category });
      return res.status(201).json(expense);
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message });
      }
      return next(error);
   }
};

exports.delExpense = async (req, res, next) => {
   try {
      const { id } = req.params;
      const result = await ExpenseService.deleteExpense(req.user._id, id);
      return res.status(200).json({ message: "Expense deleted successfully", id: result.id });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message });
      }
      return next(error);
   }
};

exports.updateExpense = async (req, res, next) => {
   try {
      const { id } = req.params;
      const { price, description, category } = req.body;
      const updated = await ExpenseService.updateExpense(req.user._id, id, { price, description, category });
      return res.status(200).json({ result: updated, message: "Expense updated successfully" });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message });
      }
      return next(error);
   }
};

exports.getAnalyticsSummary = async (req, res, next) => {
   try {
      const analytics = await ExpenseService.getAnalytics(req.user._id);
      return res.status(200).json(analytics);
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message });
      }
      return next(error);
   }
};
