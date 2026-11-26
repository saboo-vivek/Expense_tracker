const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const orderSchema = new Schema(
   {
      orderId: {
         type: String,
         required: true,
         unique: true,
         index: true,
      },
      paymentId: {
         type: String,
         default: null,
      },
      paymentSessionId: {
         type: String,
         default: null,
      },
      amount: {
         type: Number,
         default: 1000,
      },
      currency: {
         type: String,
         default: "INR",
      },
      status: {
         type: String,
         enum: ["PENDING", "SUCCESSFUL", "FAILED", "CANCELLED"],
         default: "PENDING",
      },
      verifiedAt: {
         type: Date,
         default: null,
      },
      failureReason: {
         type: String,
         default: null,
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

orderSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Order", orderSchema);
