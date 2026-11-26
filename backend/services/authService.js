const User = require("../models/user");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const SeedService = require("./seedService");

class AuthService {
   static async registerUser({ name, email, password }) {
      if (!name || !email || !password) {
         const error = new Error("Name, email, and password are required");
         error.statusCode = 400;
         throw error;
      }

      const normalizedEmail = email.toLowerCase().trim();
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser) {
         const error = new Error("User already exists with this email address");
         error.statusCode = 403;
         throw error;
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = new User({
         name: name.trim(),
         email: normalizedEmail,
         password: hashedPassword,
         totalexpenses: 0,
         ispremiumuser: false,
      });

      await newUser.save();
      return { id: newUser._id, name: newUser.name, email: newUser.email };
   }

   static async authenticateUser({ email, password }) {
      if (!email || !password) {
         const error = new Error("Email and password are required");
         error.statusCode = 400;
         throw error;
      }

      const normalizedEmail = email.toLowerCase().trim();
      let user = await User.findOne({ email: normalizedEmail });

      // Auto-provision demo/guest accounts if they don't exist yet
      const DEMO_PRESETS = {
         "guest1@vantage.local": { name: "Guest Explorer 1", pass: "guest123", isPremium: false },
         "guest2@vantage.local": { name: "Guest Explorer 2", pass: "guest123", isPremium: true },
         "admin@gmail.com": { name: "Administrator", pass: "admin123", isPremium: true },
      };

      if (!user && DEMO_PRESETS[normalizedEmail]) {
         const preset = DEMO_PRESETS[normalizedEmail];
         if (password !== preset.pass) {
            const error = new Error("Invalid credentials, Please try again!");
            error.statusCode = 401;
            throw error;
         }
         const hashedPassword = await bcrypt.hash(preset.pass, 10);
         const now = new Date();
         const oneMonthExpiry = new Date(now.getTime());
         oneMonthExpiry.setMonth(oneMonthExpiry.getMonth() + 1);
         user = new User({
            name: preset.name,
            email: normalizedEmail,
            password: hashedPassword,
            totalexpenses: 0,
            ispremiumuser: preset.isPremium,
            subscriptionStatus: preset.isPremium ? "PRO" : "FREE",
            ...(preset.isPremium ? { proActivatedAt: now, premiumExpiry: oneMonthExpiry } : {}),
         });
         await user.save();

         // Auto-seed 6 months of demo data on first guest login (works on fresh deployments)
         if (normalizedEmail === "guest1@vantage.local" || normalizedEmail === "guest2@vantage.local") {
            await SeedService.seedAccount(normalizedEmail);
            user = await User.findOne({ email: normalizedEmail });
         }
      }

      if (!user) {
         const error = new Error("User not found");
         error.statusCode = 404;
         throw error;
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
         const error = new Error("Invalid credentials, Please try again!");
         error.statusCode = 401;
         throw error;
      }

      const isPro = !!(user.ispremiumuser || user.subscriptionStatus === "PRO");
      const tokenPayload = {
         _id: user._id,
         name: user.name,
         email: user.email,
         ispremiumuser: isPro,
         subscriptionStatus: isPro ? "PRO" : "FREE",
      };

      if (isPro && user.premiumExpiry) {
         tokenPayload.premiumExpiry = user.premiumExpiry;
      }

      const token = jwt.sign(tokenPayload, process.env.TOKEN_KEY || "secretkey", {
         expiresIn: "30d",
      });

      return {
         token,
         user: {
            id: user._id,
            name: user.name,
            email: user.email,
            ispremiumuser: isPro,
            subscriptionStatus: isPro ? "PRO" : "FREE",
            proActivatedAt: user.proActivatedAt || null,
            premiumExpiry: user.premiumExpiry || null,
            totalexpenses: user.totalexpenses,
         },
      };
   }

   static async getUserProfile(userId) {
      const user = await User.findById(userId).select("-password");
      if (!user) {
         const error = new Error("User not found");
         error.statusCode = 404;
         throw error;
      }
      return user;
   }
}

module.exports = AuthService;
