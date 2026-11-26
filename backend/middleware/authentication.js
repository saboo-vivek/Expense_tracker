const jwt = require("jsonwebtoken");
const User = require("../models/user");

exports.authenticate = async (req, res, next) => {
   try {
      let token = req.header("Authorization");
      if (!token) {
         return res.status(401).json({ success: false, message: "Access denied. No token provided." });
      }

      if (token.startsWith("Bearer ")) {
         token = token.slice(7).trim();
      }

      const decoded = jwt.verify(token, process.env.TOKEN_KEY || "secretkey");
      const userId = decoded._id;

      const user = await User.findById(userId);
      if (!user) {
         return res.status(404).json({ success: false, message: "User not found." });
      }

      // Check Pro expiry and downgrade only if expired
      if ((user.ispremiumuser || user.subscriptionStatus === "PRO") && user.premiumExpiry && user.premiumExpiry < new Date()) {
         user.ispremiumuser = false;
         user.subscriptionStatus = "FREE";
         await user.save();
         const newToken = jwt.sign(
            {
               _id: user._id,
               name: user.name,
               email: user.email,
               ispremiumuser: false,
               subscriptionStatus: "FREE",
            },
            process.env.TOKEN_KEY || "secretkey",
            { expiresIn: "30d" }
         );
         res.setHeader("Authorization", newToken);
      }

      req.user = user;
      next();
   } catch (err) {
      console.error("Authentication error:", err.message);
      if (err.name === "JsonWebTokenError") {
         return res.status(400).json({ success: false, message: "Invalid token." });
      } else if (err.name === "TokenExpiredError") {
         return res.status(401).json({ success: false, message: "Token expired." });
      }
      return res.status(500).json({ success: false, message: "Internal server error." });
   }
};

exports.optionalAuthenticate = async (req, res, next) => {
   try {
      let token = req.header("Authorization");
      if (!token) return next();
      if (token.startsWith("Bearer ")) {
         token = token.slice(7).trim();
      }
      const decoded = jwt.verify(token, process.env.TOKEN_KEY || "secretkey");
      const user = await User.findById(decoded._id);
      if (user) {
         req.user = user;
      }
   } catch (err) {
      // Ignore invalid/expired token for optional auth routes
   }
   next();
};

exports.checkPremium = (req, res, next) => {
   const isPro = !!(req.user && (req.user.ispremiumuser || req.user.subscriptionStatus === "PRO"));
   if (!isPro) {
      return res.status(403).json({
         success: false,
         code: "PRO_REQUIRED",
         message: "Pro membership is required to access this feature.",
      });
   }
   next();
};
