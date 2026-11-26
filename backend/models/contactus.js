const mongoose = require("mongoose");

const SUPPORT_CATEGORIES = [
   "General Enquiry",
   "Technical Issue",
   "Payment Issue",
   "Account Issue",
   "Feature Request",
   "Other",
];

const contactSchema = new mongoose.Schema(
   {
      name: {
         type: String,
         required: true,
         trim: true,
      },
      email: {
         type: String,
         required: true,
         trim: true,
         lowercase: true,
      },
      subject: {
         type: String,
         required: true,
         trim: true,
         default: "Support Request",
      },
      category: {
         type: String,
         enum: SUPPORT_CATEGORIES,
         default: "General Enquiry",
      },
      phone: {
         type: String,
         default: "",
      },
      message: {
         type: String,
         required: true,
         trim: true,
      },
      status: {
         type: String,
         enum: ["OPEN", "IN_PROGRESS", "RESOLVED"],
         default: "OPEN",
      },
      userId: {
         type: mongoose.Schema.Types.ObjectId,
         ref: "User",
         default: null,
         index: true,
      },
   },
   {
      timestamps: true,
   }
);

module.exports = mongoose.model("Contact", contactSchema);
module.exports.SUPPORT_CATEGORIES = SUPPORT_CATEGORIES;
