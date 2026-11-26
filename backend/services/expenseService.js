const Expense = require("../models/expense");
const User = require("../models/user");

class ExpenseService {
   static async getExpenses(userId, queryParams = {}) {
      const { category, search, page, limit, sortBy, sortOrder } = queryParams;

      const filter = { userId };
      if (category && category !== "ALL") {
         filter.category = category;
      }

      if (search) {
         filter.$or = [
            { description: { $regex: search, $options: "i" } },
            { category: { $regex: search, $options: "i" } },
         ];
      }

      const sortField = sortBy || "createdAt";
      const sortDirection = sortOrder === "asc" ? 1 : -1;
      const sort = { [sortField]: sortDirection };

      // Pagination branch
      if (page || limit) {
         const currentPage = Math.max(1, parseInt(page, 10) || 1);
         const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
         const skip = (currentPage - 1) * pageSize;

         const [data, totalCount] = await Promise.all([
            Expense.find(filter).sort(sort).skip(skip).limit(pageSize),
            Expense.countDocuments(filter),
         ]);

         return {
            paginated: true,
            data,
            pagination: {
               currentPage,
               pageSize,
               totalCount,
               totalPages: Math.ceil(totalCount / pageSize),
            },
         };
      }

      // Default unpaginated query (backward compatibility)
      const data = await Expense.find(filter).sort(sort);
      return { paginated: false, data };
   }

   static async createExpense(userId, { price, description, category }) {
      const parsedPrice = Number(price);
      if (isNaN(parsedPrice) || parsedPrice <= 0) {
         const error = new Error("Price must be a valid positive number");
         error.statusCode = 400;
         throw error;
      }

      if (!description || typeof description !== "string" || !description.trim()) {
         const error = new Error("Description is required");
         error.statusCode = 400;
         throw error;
      }

      const expenseCategory = category && typeof category === "string" ? category.trim() : "General";

      const expense = new Expense({
         price: parsedPrice,
         description: description.trim(),
         category: expenseCategory,
         userId,
      });

      await expense.save();

      // Atomically update user total expenses
      await User.findByIdAndUpdate(userId, {
         $inc: { totalexpenses: parsedPrice },
      });

      return expense;
   }

   static async deleteExpense(userId, expenseId) {
      const exp = await Expense.findOne({ _id: expenseId, userId });
      if (!exp) {
         const error = new Error("Expense not found or unauthorized");
         error.statusCode = 404;
         throw error;
      }

      const amountToDeduct = Number(exp.price) || 0;
      await exp.deleteOne();

      const updatedUser = await User.findById(userId);
      if (updatedUser) {
         const newTotal = Math.max(0, (Number(updatedUser.totalexpenses) || 0) - amountToDeduct);
         updatedUser.totalexpenses = newTotal;
         await updatedUser.save();
      }

      return { id: expenseId };
   }

   static async updateExpense(userId, expenseId, { price, description, category }) {
      const existingExpense = await Expense.findOne({ _id: expenseId, userId });
      if (!existingExpense) {
         const error = new Error("Expense not found or unauthorized");
         error.statusCode = 404;
         throw error;
      }

      const newPrice = price !== undefined ? Number(price) : existingExpense.price;
      if (isNaN(newPrice) || newPrice <= 0) {
         const error = new Error("Price must be a valid positive number");
         error.statusCode = 400;
         throw error;
      }

      const oldPrice = Number(existingExpense.price) || 0;
      const delta = newPrice - oldPrice;

      const updatedExpense = await Expense.findOneAndUpdate(
         { _id: expenseId, userId },
         {
            price: newPrice,
            description: description !== undefined ? description.trim() : existingExpense.description,
            category: category !== undefined ? category.trim() : existingExpense.category,
         },
         { new: true }
      );

      if (delta !== 0) {
         await User.findByIdAndUpdate(userId, {
            $inc: { totalexpenses: delta },
         });
      }

      return updatedExpense;
   }

   static async getAnalytics(userId) {
      const [categoryStats, dailyStats, totalStats] = await Promise.all([
         Expense.aggregate([
            { $match: { userId } },
            {
               $group: {
                  _id: "$category",
                  total: { $sum: "$price" },
                  count: { $sum: 1 },
                  avgTicket: { $avg: "$price" },
               },
            },
            { $sort: { total: -1 } },
         ]),
         Expense.aggregate([
            {
               $match: {
                  userId,
                  createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
               },
            },
            {
               $group: {
                  _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                  total: { $sum: "$price" },
                  count: { $sum: 1 },
               },
            },
            { $sort: { _id: 1 } },
         ]),
         Expense.aggregate([
            { $match: { userId } },
            {
               $group: {
                  _id: null,
                  totalVolume: { $sum: "$price" },
                  totalCount: { $sum: 1 },
                  avgAmount: { $avg: "$price" },
               },
            },
         ]),
      ]);

      return {
         categories: categoryStats,
         dailyTimeline: dailyStats,
         summary: totalStats[0] || { totalVolume: 0, totalCount: 0, avgAmount: 0 },
      };
   }
}

module.exports = ExpenseService;
