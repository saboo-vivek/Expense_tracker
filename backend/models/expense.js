const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const expenseSchema = new Schema(
   {
      price: {
         type: Number,
         required: true,
         min: 0,
      },
      description: {
         type: String,
         required: true,
         trim: true,
      },
      category: {
         type: String,
         required: true,
         trim: true,
         default: "General",
      },
      userId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "User",
         required: true,
         index: true,
      },
   },
   {
      timestamps: true,
   }
);

// Compound indexes for high-speed queries, pagination, and analytics
expenseSchema.index({ userId: 1, createdAt: -1 });
expenseSchema.index({ userId: 1, category: 1 });

module.exports = mongoose.model("Expense", expenseSchema);
