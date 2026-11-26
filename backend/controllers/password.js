const { v4: uuidv4 } = require("uuid");
const ForgotPassword = require("../models/forgotpassword");
const User = require("../models/user");
const bcrypt = require("bcrypt");
const { sendTransactionalEmail } = require("../services/emailService");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

exports.postForgotpass = async (req, res) => {
   try {
      const rawEmail = req.body?.email || "";
      const email = rawEmail.toLowerCase().trim();

      if (!email || !EMAIL_REGEX.test(email)) {
         return res.status(400).json({ success: false, error: "Please enter a valid email address." });
      }

      const user = await User.findOne({ email });
      if (!user) {
         return res.status(404).json({ success: false, error: "No account found with this email address." });
      }

      // Deactivate any previous active reset requests for this user
      await ForgotPassword.updateMany({ userId: user._id, isActive: true }, { $set: { isActive: false } });

      const uuid = uuidv4();
      const forgotpasswordrequest = new ForgotPassword({
         uuid,
         userId: user._id,
         isActive: true,
         userEmail: email,
      });
      await forgotpasswordrequest.save();

      const frontendBase = process.env.FRONTEND_BASE_URL || "http://localhost:3000";
      const resetBase = process.env.FRONTEND_RESETLINK
         ? process.env.FRONTEND_RESETLINK.replace(":3001", ":3000")
         : `${frontendBase}/resetpassword`;
      const resetPasswordLink = `${resetBase}/${uuid}`;

      let emailSent = false;
      try {
         emailSent = await sendTransactionalEmail({
            to: email,
            subject: "EasyKhata — Reset Your Password",
            textContent: `Click the link below to reset your EasyKhata password:\n\n${resetPasswordLink}`,
            params: { uuid },
         });
      } catch (mailErr) {
         console.warn("[PasswordReset] External email delivery skipped:", mailErr.message);
      }

      return res.status(200).json({
         success: true,
         emailSent,
         message: emailSent
            ? "A password reset link has been sent to your email address."
            : "Password reset link generated. Use the link below to set a new password.",
         resetPath: `/resetpassword/${uuid}`,
         link: resetPasswordLink,
      });
   } catch (err) {
      console.error("Error in postForgotpass:", err);
      return res.status(500).json({ success: false, error: "Internal server error" });
   }
};

exports.verifyResetToken = async (req, res) => {
   try {
      const { uuid } = req.params;
      const record = await ForgotPassword.findOne({ uuid, isActive: true });
      if (!record) {
         return res.status(404).json({ success: false, error: "This password reset link is invalid or has expired." });
      }
      return res.status(200).json({ success: true, email: record.userEmail });
   } catch (err) {
      console.error("Error verifying reset token:", err);
      return res.status(500).json({ success: false, error: "Internal server error" });
   }
};

exports.postUpdate = async (req, res) => {
   const { password } = req.body;
   const { uuid } = req.params;

   try {
      if (!password || typeof password !== "string" || password.length < 6) {
         return res.status(400).json({
            success: false,
            error: "New password must be at least 6 characters long.",
         });
      }

      const forgotpassword = await ForgotPassword.findOneAndUpdate(
         { uuid, isActive: true },
         { $set: { isActive: false } }
      );

      if (!forgotpassword) {
         return res.status(400).json({
            success: false,
            error: "This reset link is invalid or has already been used.",
         });
      }

      const user = await User.findOne({ email: forgotpassword.userEmail.toLowerCase().trim() });
      if (!user) {
         return res.status(404).json({ success: false, error: "User account not found." });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      await User.findByIdAndUpdate(user._id, { password: hashedPassword });

      return res.status(200).json({ success: true, message: "Password changed successfully. You can now sign in." });
   } catch (err) {
      console.error("Error in postUpdate:", err);
      return res.status(500).json({ success: false, error: "Internal server error" });
   }
};

exports.changePassword = async (req, res) => {
   try {
      const { currentPassword, newPassword, confirmPassword } = req.body;
      const userId = req.user._id;

      if (!currentPassword || !newPassword) {
         return res.status(400).json({
            success: false,
            error: "Current password and new password are required.",
         });
      }

      if (typeof newPassword !== "string" || newPassword.length < 6) {
         return res.status(400).json({
            success: false,
            error: "New password must be at least 6 characters long.",
         });
      }

      if (confirmPassword !== undefined && newPassword !== confirmPassword) {
         return res.status(400).json({
            success: false,
            error: "New password and confirmation do not match.",
         });
      }

      if (currentPassword === newPassword) {
         return res.status(400).json({
            success: false,
            error: "New password must be different from your current password.",
         });
      }

      const user = await User.findById(userId);
      if (!user) {
         return res.status(404).json({ success: false, error: "User not found." });
      }

      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
         return res.status(401).json({
            success: false,
            error: "Current password is incorrect.",
         });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      user.password = hashedPassword;
      await user.save();

      return res.status(200).json({
         success: true,
         message: "Your password has been updated successfully.",
      });
   } catch (err) {
      console.error("Error in changePassword:", err);
      return res.status(500).json({ success: false, error: "Internal server error" });
   }
};
