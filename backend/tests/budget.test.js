const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const User = require("../models/user");
const Budget = require("../models/budget");
const Recurring = require("../models/recurring");

describe("Budgets & Recurring Outflows API", () => {
   let authToken = null;
   let userId = null;
   let budgetId = null;
   let recurringId = null;

   beforeAll(async () => {
      if (mongoose.connection.readyState === 0) {
         await mongoose.connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/expense_tracker_test");
      }

      const email = `budget_${Date.now()}@vantage.local`;
      await request(app).post("/signup").send({
         name: "Budget Auditor",
         email,
         password: "SecurePassword123!",
      });

      const loginRes = await request(app).post("/login").send({
         email,
         password: "SecurePassword123!",
      });

      authToken = loginRes.body.token;
      userId = loginRes.body.user.id;
   });

   afterAll(async () => {
      await Budget.deleteMany({ userId });
      await Recurring.deleteMany({ userId });
      await User.deleteOne({ _id: userId });
      await mongoose.connection.close();
   });

   // Budget Suite
   test("POST /budget sets budget for a category with 200", async () => {
      const res = await request(app)
         .post("/budget")
         .set("Authorization", `Bearer ${authToken}`)
         .send({
            category: "Food & Dining",
            amount: 800,
            period: "MONTHLY",
         });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.budget.amount).toBe(800);
      budgetId = res.body.budget._id;
   });

   test("GET /budgets returns active user budgets", async () => {
      const res = await request(app)
         .get("/budgets")
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.budgets)).toBe(true);
      expect(res.body.budgets.length).toBeGreaterThanOrEqual(1);
   });

   test("GET /budgets/status calculates budget utilization", async () => {
      const res = await request(app)
         .get("/budgets/status")
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.status).toHaveProperty("categories");
      expect(res.body.status).toHaveProperty("totalSpent");
   });

   test("DELETE /budget/:id removes category budget", async () => {
      const res = await request(app)
         .delete(`/budget/${budgetId}`)
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
   });

   // Recurring Suite
   test("POST /recurring creates recurring outflow subscription with 201", async () => {
      const res = await request(app)
         .post("/recurring")
         .set("Authorization", `Bearer ${authToken}`)
         .send({
            name: "Cloud Server",
            amount: 60,
            category: "Subscriptions",
            frequency: "Monthly",
            dueDay: 5,
         });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.subscription.name).toBe("Cloud Server");
      recurringId = res.body.subscription._id;
   });

   test("GET /recurring lists user subscriptions", async () => {
      const res = await request(app)
         .get("/recurring")
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.subscriptions)).toBe(true);
      expect(res.body.subscriptions.length).toBe(1);
   });

   test("POST /recurring/:id/execute stamps outflow into primary ledger with 201", async () => {
      const res = await request(app)
         .post(`/recurring/${recurringId}/execute`)
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.expense.description).toContain("Cloud Server (Recurring)");
      expect(res.body.expense.price).toBe(60);

      const user = await User.findById(userId);
      expect(user.totalexpenses).toBe(60);
   });

   test("DELETE /recurring/:id removes subscription", async () => {
      const res = await request(app)
         .delete(`/recurring/${recurringId}`)
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
   });
});
