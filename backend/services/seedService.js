const bcrypt = require("bcrypt");
const User = require("../models/user");
const Expense = require("../models/expense");
const Budget = require("../models/budget");
const Recurring = require("../models/recurring");

/**
 * Generates a Date `monthsBack` months ago on a specific `dayOfMonth`.
 * Clamps safely to the last day of that month and never exceeds `now`.
 */
function dateInMonth(monthsBack, dayOfMonth, hour = 12) {
   const now = new Date();
   const target = new Date(now.getFullYear(), now.getMonth() - monthsBack, 1, hour, 15, 0);
   const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
   const clampedDay = Math.min(dayOfMonth, maxDay);
   target.setDate(clampedDay);
   if (target > now) {
      return new Date(now.getTime() - 2 * 60 * 60 * 1000);
   }
   return target;
}

function buildGuest1Dataset() {
   const expenses = [];
   const monthlyFixed = [
      { price: 12500, description: "Monthly Apartment Rent", category: "Rent", day: 2 },
      { price: 1450, description: "Electricity & Water Utility", category: "Bill", day: 6 },
      { price: 999, description: "Fiber Broadband Plan", category: "Bill", day: 8 },
      { price: 2450, description: "BigBasket Monthly Groceries", category: "Food", day: 11 },
      { price: 1650, description: "Metro Card & Cab Commute", category: "Travel", day: 14 },
   ];

   // Populate 6 months (0 = current month, 1..5 = previous 5 months)
   for (let m = 0; m <= 5; m++) {
      monthlyFixed.forEach((item, idx) => {
         // Slight realistic variance on utilities/groceries
         const variance = idx >= 1 && idx <= 4 ? ((m * 137) % 320) - 120 : 0;
         expenses.push({
            price: Math.max(200, item.price + variance),
            description: item.description,
            category: item.category,
            date: dateInMonth(m, item.day, 10 + idx),
         });
      });
   }

   // Discretionary transactions across the 6 months
   const discretionary = [
      { m: 0, day: 1, price: 540, description: "Lunch Bowl & Beverages", category: "Food" },
      { m: 0, day: 3, price: 1490, description: "USB-C Hub & Cables", category: "Electronics" },
      { m: 0, day: 5, price: 920, description: "Organic Vegetables & Fruits", category: "Food" },
      { m: 0, day: 9, price: 2890, description: "Running Shoes & Apparel", category: "Shopping" },
      { m: 1, day: 4, price: 3200, description: "Wireless Mechanical Keyboard", category: "Electronics" },
      { m: 1, day: 12, price: 850, description: "Designing Data-Intensive Apps", category: "Books" },
      { m: 1, day: 19, price: 1650, description: "Weekend Dinner with Friends", category: "Food" },
      { m: 1, day: 24, price: 2100, description: "Fuel Refill & Bike Service", category: "Vehicles" },
      { m: 2, day: 5, price: 4200, description: "27-inch Monitor Stand & Accessories", category: "Electronics" },
      { m: 2, day: 16, price: 1850, description: "Intercity Train Ticket", category: "Travel" },
      { m: 2, day: 22, price: 1320, description: "Casual Shirts & Denim", category: "Shopping" },
      { m: 3, day: 7, price: 2600, description: "Car/Bike Insurance Top-up", category: "Vehicles" },
      { m: 3, day: 18, price: 1180, description: "System Design & Clean Code Books", category: "Books" },
      { m: 3, day: 25, price: 1940, description: "Family Dinner Outing", category: "Food" },
      { m: 4, day: 9, price: 3450, description: "Noise-Cancelling Earbuds", category: "Electronics" },
      { m: 4, day: 15, price: 2750, description: "Weekend Hill Station Trip", category: "Travel" },
      { m: 4, day: 26, price: 1590, description: "Home Kitchen Essentials", category: "Shopping" },
      { m: 5, day: 10, price: 1420, description: "Coffee & Bakery Catchups", category: "Food" },
      { m: 5, day: 20, price: 2200, description: "Vehicle Tire & Brake Check", category: "Vehicles" },
      { m: 5, day: 27, price: 960, description: "Technical Reference Paperbacks", category: "Books" },
   ];

   discretionary.forEach((item) => {
      expenses.push({
         price: item.price,
         description: item.description,
         category: item.category,
         date: dateInMonth(item.m, item.day, 15),
      });
   });

   const budgets = [
      { category: "OVERALL", amount: 35000, period: "MONTHLY" },
      { category: "Food", amount: 8000, period: "MONTHLY" },
      { category: "Travel", amount: 6000, period: "MONTHLY" },
      { category: "Shopping", amount: 5000, period: "MONTHLY" },
      { category: "Electronics", amount: 5000, period: "MONTHLY" },
   ];

   const recurring = [
      { name: "JioFiber Broadband", amount: 999, category: "Bill", frequency: "Monthly", dueDay: 8, isActive: true },
      { name: "Cloud Storage Pro", amount: 499, category: "Electronics", frequency: "Monthly", dueDay: 12, isActive: true },
      { name: "Fitness Studio Pass", amount: 1800, category: "Shopping", frequency: "Monthly", dueDay: 1, isActive: true },
   ];

   return { expenses, budgets, recurring };
}

function buildGuest2Dataset() {
   const expenses = [];
   const monthlyFixed = [
      { price: 24000, description: "Studio Loft & Workspace Rent", category: "Rent", day: 1 },
      { price: 2850, description: "Airtel Black & Smart Home Utilities", category: "Bill", day: 5 },
      { price: 4200, description: "Gourmet Groceries & Meal Prep", category: "Food", day: 9 },
      { price: 3600, description: "Uber Premier & Fuel", category: "Travel", day: 13 },
      { price: 2200, description: "AWS & Cloud SaaS Hosting", category: "Electronics", day: 18 },
   ];

   for (let m = 0; m <= 5; m++) {
      monthlyFixed.forEach((item, idx) => {
         const variance = idx >= 1 ? ((m * 241) % 600) - 250 : 0;
         expenses.push({
            price: Math.max(500, item.price + variance),
            description: item.description,
            category: item.category,
            date: dateInMonth(m, item.day, 11 + idx),
         });
      });
   }

   const discretionary = [
      { m: 0, day: 2, price: 6400, description: "Domestic Flight Booking (BLR-DEL)", category: "Travel" },
      { m: 0, day: 6, price: 2950, description: "Client Networking Dinner", category: "Food" },
      { m: 0, day: 10, price: 4800, description: "Ergonomic Desk Lamp & Webcam", category: "Electronics" },
      { m: 1, day: 3, price: 8900, description: "Smartwatch & Fitness Band", category: "Electronics" },
      { m: 1, day: 14, price: 5400, description: "Business Blazer & Footwear", category: "Shopping" },
      { m: 1, day: 21, price: 3800, description: "SUV Periodic Maintenance", category: "Vehicles" },
      { m: 2, day: 7, price: 7200, description: "Boutique Hotel Stay (Conference)", category: "Travel" },
      { m: 2, day: 15, price: 1950, description: "Venture & Strategy Hardcovers", category: "Books" },
      { m: 2, day: 23, price: 3100, description: "Artisan Coffee & Team Lunch", category: "Food" },
      { m: 3, day: 4, price: 11500, description: "4K Secondary Display", category: "Electronics" },
      { m: 3, day: 16, price: 4300, description: "Airport Lounge & Cab Transfers", category: "Travel" },
      { m: 3, day: 26, price: 2900, description: "Weekend Apparel Haul", category: "Shopping" },
      { m: 4, day: 8, price: 5200, description: "Car Detailing & Tire Alignment", category: "Vehicles" },
      { m: 4, day: 19, price: 3650, description: "Fine Dining Celebration", category: "Food" },
      { m: 4, day: 25, price: 2400, description: "Annual Tech & Finance Subscriptions", category: "Books" },
      { m: 5, day: 6, price: 6800, description: "Express Flight & Hotel", category: "Travel" },
      { m: 5, day: 17, price: 4100, description: "Mechanical Keycaps & Desk Mat", category: "Shopping" },
      { m: 5, day: 24, price: 2700, description: "Team Bistro Evening", category: "Food" },
   ];

   discretionary.forEach((item) => {
      expenses.push({
         price: item.price,
         description: item.description,
         category: item.category,
         date: dateInMonth(item.m, item.day, 16),
      });
   });

   const budgets = [
      { category: "OVERALL", amount: 75000, period: "MONTHLY" },
      { category: "Rent", amount: 25000, period: "MONTHLY" },
      { category: "Travel", amount: 15000, period: "MONTHLY" },
      { category: "Food", amount: 12000, period: "MONTHLY" },
      { category: "Electronics", amount: 12000, period: "MONTHLY" },
      { category: "Shopping", amount: 10000, period: "MONTHLY" },
   ];

   const recurring = [
      { name: "AWS Cloud Infra", amount: 2200, category: "Electronics", frequency: "Monthly", dueDay: 18, isActive: true },
      { name: "Co-working Desk Pass", amount: 6500, category: "Rent", frequency: "Monthly", dueDay: 1, isActive: true },
      { name: "Airtel Black Plan", amount: 1799, category: "Bill", frequency: "Monthly", dueDay: 5, isActive: true },
      { name: "Executive Gym Club", amount: 3200, category: "Shopping", frequency: "Monthly", dueDay: 10, isActive: true },
   ];

   return { expenses, budgets, recurring };
}

const DEMO_ACCOUNTS = {
   "guest1@vantage.local": {
      name: "Guest Explorer 1",
      password: "guest123",
      ispremiumuser: false,
      builder: buildGuest1Dataset,
   },
   "guest2@vantage.local": {
      name: "Guest Explorer 2",
      password: "guest123",
      ispremiumuser: true,
      builder: buildGuest2Dataset,
   },
};

class SeedService {
   static async seedAccount(email, { force = false } = {}) {
      const normalizedEmail = email.toLowerCase().trim();
      const config = DEMO_ACCOUNTS[normalizedEmail];
      if (!config) return null;

      let user = await User.findOne({ email: normalizedEmail });
      if (!user) {
         const hashedPassword = await bcrypt.hash(config.password, 10);
         user = new User({
            name: config.name,
            email: normalizedEmail,
            password: hashedPassword,
            totalexpenses: 0,
            ispremiumuser: config.ispremiumuser,
         });
         await user.save();
      }

      const existingCount = await Expense.countDocuments({ userId: user._id });
      if (existingCount > 0 && !force) {
         return { email: normalizedEmail, skipped: true, existingCount };
      }

      await Promise.all([
         Expense.deleteMany({ userId: user._id }),
         Budget.deleteMany({ userId: user._id }),
         Recurring.deleteMany({ userId: user._id }),
      ]);

      const { expenses, budgets, recurring } = config.builder();

      const expenseDocs = expenses.map((e) => ({
         userId: user._id,
         price: e.price,
         description: e.description,
         category: e.category,
         createdAt: e.date,
         updatedAt: e.date,
      }));

      await Expense.insertMany(expenseDocs);
      const totalSpent = expenseDocs.reduce((sum, e) => sum + e.price, 0);

      user.totalexpenses = totalSpent;
      user.ispremiumuser = config.ispremiumuser;
      user.subscriptionStatus = config.ispremiumuser ? "PRO" : "FREE";
      if (config.ispremiumuser) {
         const now = new Date();
         if (!user.proActivatedAt) user.proActivatedAt = now;
         if (!user.premiumExpiry || user.premiumExpiry < now) {
            const exp = new Date(now.getTime());
            exp.setMonth(exp.getMonth() + 1);
            user.premiumExpiry = exp;
         }
      }
      await user.save();

      await Budget.insertMany(budgets.map((b) => ({ ...b, userId: user._id })));
      await Recurring.insertMany(recurring.map((r) => ({ ...r, userId: user._id })));

      return {
         email: normalizedEmail,
         skipped: false,
         expensesInserted: expenseDocs.length,
         budgetsInserted: budgets.length,
         recurringInserted: recurring.length,
         totalSpent,
      };
   }

   static async ensureDemoAccountsSeeded({ force = false } = {}) {
      const results = [];
      for (const email of Object.keys(DEMO_ACCOUNTS)) {
         const res = await SeedService.seedAccount(email, { force });
         results.push(res);
      }
      return results;
   }
}

module.exports = SeedService;
