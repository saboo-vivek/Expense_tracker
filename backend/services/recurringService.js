const Recurring = require("../models/recurring");
const Expense = require("../models/expense");
const User = require("../models/user");

class RecurringService {
   static async getRecurring(userId) {
      return await Recurring.find({ userId }).sort({ createdAt: -1 });
   }

   static async createRecurring(userId, { name, amount, category, frequency, dueDay }) {
      if (!name || amount === undefined || Number(amount) <= 0) {
         const error = new Error("Name and a valid positive amount are required");
         error.statusCode = 400;
         throw error;
      }

      const subscription = new Recurring({
         userId,
         name: name.trim(),
         amount: Number(amount),
         category: category || "Bill",
         frequency: frequency || "Monthly",
         dueDay: Number(dueDay) || 1,
         isActive: true,
      });

      await subscription.save();
      return subscription;
   }

   static async deleteRecurring(userId, recurringId) {
      const deleted = await Recurring.findOneAndDelete({ _id: recurringId, userId });
      if (!deleted) {
         const error = new Error("Subscription record not found");
         error.statusCode = 404;
         throw error;
      }
      return deleted;
   }

   static async executeRecurring(userId, recurringId) {
      const sub = await Recurring.findOne({ _id: recurringId, userId });
      if (!sub) {
         const error = new Error("Subscription record not found");
         error.statusCode = 404;
         throw error;
      }

      const newExpense = new Expense({
         price: sub.amount,
         description: `${sub.name} (Recurring)`,
         category: sub.category,
         userId,
      });
      await newExpense.save();

      await User.findByIdAndUpdate(userId, {
         $inc: { totalexpenses: sub.amount },
      });

      sub.lastExecuted = new Date();
      await sub.save();

      return newExpense;
   }
}

module.exports = RecurringService;
