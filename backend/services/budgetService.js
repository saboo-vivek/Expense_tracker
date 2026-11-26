const Budget = require("../models/budget");
const Expense = require("../models/expense");

class BudgetService {
   static async getBudgets(userId) {
      return await Budget.find({ userId });
   }

   static async setBudget(userId, { category, amount, period }) {
      if (!category || amount === undefined || Number(amount) < 0) {
         const error = new Error("Category and a valid non-negative amount are required");
         error.statusCode = 400;
         throw error;
      }

      return await Budget.findOneAndUpdate(
         { userId, category: category.trim() },
         {
            amount: Number(amount),
            period: period || "MONTHLY",
         },
         { new: true, upsert: true }
      );
   }

   static async deleteBudget(userId, budgetId) {
      const deleted = await Budget.findOneAndDelete({ _id: budgetId, userId });
      if (!deleted) {
         const error = new Error("Budget not found");
         error.statusCode = 404;
         throw error;
      }
      return deleted;
   }

   static async getBudgetStatus(userId) {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

      const [budgets, currentExpenses] = await Promise.all([
         Budget.find({ userId }),
         Expense.find({
            userId,
            createdAt: { $gte: startOfMonth, $lte: endOfMonth },
         }),
      ]);

      const catSpentMap = {};
      let totalSpent = 0;

      currentExpenses.forEach((exp) => {
         const cat = exp.category || "Unclassified";
         const amt = Number(exp.price) || 0;
         catSpentMap[cat] = (catSpentMap[cat] || 0) + amt;
         totalSpent += amt;
      });

      const statusList = budgets.map((b) => {
         const spent = b.category === "OVERALL" ? totalSpent : (catSpentMap[b.category] || 0);
         const remaining = Math.max(0, b.amount - spent);
         const usagePercent = b.amount > 0 ? Math.round((spent / b.amount) * 100) : 0;

         return {
            id: b._id,
            category: b.category,
            allocated: b.amount,
            spent,
            remaining,
            usagePercent,
            isWarning: usagePercent >= 80 && usagePercent < 100,
            isExceeded: usagePercent >= 100,
         };
      });

      return {
         totalBudget: budgets.find((b) => b.category === "OVERALL")?.amount || budgets.reduce((acc, b) => acc + b.amount, 0),
         totalSpent,
         categories: statusList,
      };
   }
}

module.exports = BudgetService;
