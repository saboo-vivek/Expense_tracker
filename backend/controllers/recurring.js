const RecurringService = require("../services/recurringService");

exports.getRecurring = async (req, res, next) => {
   try {
      const subscriptions = await RecurringService.getRecurring(req.user._id);
      return res.status(200).json({ success: true, subscriptions });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message, success: false });
      }
      return next(error);
   }
};

exports.createRecurring = async (req, res, next) => {
   try {
      const { name, amount, category, frequency, dueDay } = req.body;
      const subscription = await RecurringService.createRecurring(req.user._id, {
         name,
         amount,
         category,
         frequency,
         dueDay,
      });
      return res.status(201).json({ success: true, subscription });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message, success: false });
      }
      return next(error);
   }
};

exports.deleteRecurring = async (req, res, next) => {
   try {
      const { id } = req.params;
      await RecurringService.deleteRecurring(req.user._id, id);
      return res.status(200).json({ success: true, message: "Subscription deleted successfully" });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message, success: false });
      }
      return next(error);
   }
};

exports.executeRecurring = async (req, res, next) => {
   try {
      const { id } = req.params;
      const expense = await RecurringService.executeRecurring(req.user._id, id);
      return res.status(201).json({
         success: true,
         message: "Recurring outflow stamped to ledger successfully",
         expense,
      });
   } catch (error) {
      if (error.statusCode) {
         return res.status(error.statusCode).json({ error: error.message, success: false });
      }
      return next(error);
   }
};
