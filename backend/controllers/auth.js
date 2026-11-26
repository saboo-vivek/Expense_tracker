const AuthService = require("../services/authService");

exports.postSignup = async (req, res, next) => {
   try {
      const { name, email, password } = req.body;
      const user = await AuthService.registerUser({ name, email, password });
      return res.status(201).json({ message: "Signed up successfully", success: true, user });
   } catch (err) {
      if (err.statusCode) {
         return res.status(err.statusCode).json({ error: err.message, success: false });
      }
      return next(err);
   }
};

exports.postLogin = async (req, res, next) => {
   try {
      const { email, password } = req.body;
      const result = await AuthService.authenticateUser({ email, password });
      return res.status(200).json({
         message: "Login successful",
         token: result.token,
         user: result.user,
         success: true,
      });
   } catch (err) {
      if (err.statusCode) {
         return res.status(err.statusCode).json({ error: err.message, success: false });
      }
      return next(err);
   }
};

exports.getMe = async (req, res, next) => {
   try {
      const user = await AuthService.getUserProfile(req.user._id);
      return res.status(200).json({ success: true, user });
   } catch (err) {
      if (err.statusCode) {
         return res.status(err.statusCode).json({ error: err.message, success: false });
      }
      return next(err);
   }
};
