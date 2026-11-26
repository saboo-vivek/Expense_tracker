const Contact = require("../models/contactus");
const { SUPPORT_CATEGORIES } = require("../models/contactus");
const { sendTransactionalEmail } = require("../services/emailService");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.createSupportTicket = async (req, res) => {
   try {
      const { name, email, subject, category, message, phone } = req.body;
      const userId = req.user ? req.user._id : null;

      const resolvedName = (name || req.user?.name || "").trim();
      const resolvedEmail = (email || req.user?.email || "").trim().toLowerCase();
      const resolvedSubject = (subject || "Support Request").trim();
      const resolvedCategory = SUPPORT_CATEGORIES.includes(category) ? category : "General Enquiry";
      const resolvedMessage = (message || "").trim();

      if (!resolvedName || resolvedName.length < 2) {
         return res.status(400).json({ success: false, error: "Please provide your name (at least 2 characters)." });
      }

      if (!resolvedEmail || !EMAIL_REGEX.test(resolvedEmail)) {
         return res.status(400).json({ success: false, error: "Please provide a valid email address." });
      }

      if (!resolvedSubject || resolvedSubject.length < 3) {
         return res.status(400).json({ success: false, error: "Please enter a subject (at least 3 characters)." });
      }

      if (!resolvedMessage || resolvedMessage.length < 10) {
         return res.status(400).json({ success: false, error: "Please enter a message of at least 10 characters." });
      }

      const ticket = new Contact({
         name: resolvedName,
         email: resolvedEmail,
         subject: resolvedSubject,
         category: resolvedCategory,
         phone: phone ? String(phone).trim() : "",
         message: resolvedMessage,
         status: "OPEN",
         userId,
      });

      await ticket.save();

      // Optional Brevo / SendInBlue email notification if configured
      try {
         await sendTransactionalEmail({
            to: process.env.SENDER_EMAIL,
            subject: `[${resolvedCategory}] ${resolvedSubject}`,
            textContent: `From: ${resolvedName} (${resolvedEmail})\nCategory: ${resolvedCategory}\n\n${resolvedMessage}`,
         });
      } catch (mailErr) {
         // Do not fail ticket persistence if external email provider rejects
         console.warn("[Support] Email notification skipped:", mailErr.message);
      }

      return res.status(201).json({
         success: true,
         message: "Your support request has been submitted. Our team will review it shortly.",
         ticket: {
            id: ticket._id,
            subject: ticket.subject,
            category: ticket.category,
            status: ticket.status,
            createdAt: ticket.createdAt,
         },
      });
   } catch (error) {
      console.error("Error creating support ticket:", error);
      return res.status(500).json({ success: false, error: "Unable to submit support request right now." });
   }
};

exports.getMySupportTickets = async (req, res) => {
   try {
      const tickets = await Contact.find({ userId: req.user._id })
         .select("subject category status createdAt")
         .sort({ createdAt: -1 })
         .limit(10);
      return res.status(200).json({ success: true, tickets });
   } catch (error) {
      console.error("Error fetching support tickets:", error);
      return res.status(500).json({ success: false, error: "Internal server error" });
   }
};
