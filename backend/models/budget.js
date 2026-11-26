const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const budgetSchema = new Schema(
   {
      userId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "User",
         required: true,
         index: true,
      },
      category: {
         type: String,
         default: "OVERALL", // "OVERALL" or specific category like "Food", "Travel"
         required: true,
      },
      amount: {
         type: Number,
         required: true,
         min: 0,
      },
      period: {
         type: String,
         enum: ["MONTHLY", "WEEKLY", "YEARLY"],
         default: "MONTHLY",
      },
   },
   {
      timestamps: true,
   }
);

// Prevent duplicate budgets for the same category for the same user
budgetSchema.index({ userId: 1, category: 1 }, { unique: true });

module.exports = mongoose.model("Budget", budgetSchema);
