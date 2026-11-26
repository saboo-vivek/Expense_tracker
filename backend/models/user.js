const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const userSchema = new Schema(
   {
      name: {
         type: String,
         required: true,
         trim: true,
      },
      email: {
         type: String,
         required: true,
         unique: true,
         lowercase: true,
         trim: true,
      },
      password: {
         type: String,
         required: true,
      },
      ispremiumuser: {
         type: Boolean,
         default: false,
      },
      subscriptionStatus: {
         type: String,
         enum: ["FREE", "PRO"],
         default: "FREE",
      },
      proActivatedAt: {
         type: Date,
         default: null,
      },
      premiumExpiry: {
         type: Date,
         default: null,
      },
      proTransactionId: {
         type: String,
         default: null,
      },
      totalexpenses: {
         type: Number,
         default: 0,
      },
   },
   {
      timestamps: true,
   }
);

module.exports = mongoose.model("User", userSchema);
