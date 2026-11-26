const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const recurringSchema = new Schema(
   {
      userId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "User",
         required: true,
         index: true,
      },
      name: {
         type: String,
         required: true,
         trim: true,
      },
      amount: {
         type: Number,
         required: true,
         min: 0,
      },
      category: {
         type: String,
         required: true,
      },
      frequency: {
         type: String,
         enum: ["Weekly", "Monthly", "Yearly"],
         default: "Monthly",
      },
      dueDay: {
         type: Number,
         default: 1,
         min: 1,
         max: 31,
      },
      isActive: {
         type: Boolean,
         default: true,
      },
      lastExecuted: {
         type: Date,
      },
   },
   {
      timestamps: true,
   }
);

module.exports = mongoose.model("Recurring", recurringSchema);
