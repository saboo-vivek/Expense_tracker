const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const User = require("../models/user");
const Expense = require("../models/expense");

describe("Expenses Ledger & Analytics API", () => {
   let authToken = null;
   let userId = null;
   let createdExpenseId = null;

   beforeAll(async () => {
      if (mongoose.connection.readyState === 0) {
         await mongoose.connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/expense_tracker_test");
      }

      const email = `ledger_${Date.now()}@vantage.local`;
      const signupRes = await request(app).post("/signup").send({
         name: "Ledger Tester",
         email,
         password: "TestPassword123!",
      });

      const loginRes = await request(app).post("/login").send({
         email,
         password: "TestPassword123!",
      });

      authToken = loginRes.body.token;
      userId = loginRes.body.user.id;
   });

   afterAll(async () => {
      await Expense.deleteMany({ userId });
      await User.deleteOne({ _id: userId });
      await mongoose.connection.close();
   });

   test("POST /addexpense creates an expense and increments user total", async () => {
      const res = await request(app)
         .post("/addexpense")
         .set("Authorization", `Bearer ${authToken}`)
         .send({
            price: 250,
            description: "Cloud Server Hosting",
            category: "Technology",
         });

      expect(res.status).toBe(201);
      expect(res.body.price).toBe(250);
      expect(res.body.description).toBe("Cloud Server Hosting");
      createdExpenseId = res.body._id;

      const user = await User.findById(userId);
      expect(user.totalexpenses).toBe(250);
   });

   test("POST /addexpense rejects negative or non-numeric price with 400", async () => {
      const res = await request(app)
         .post("/addexpense")
         .set("Authorization", `Bearer ${authToken}`)
         .send({
            price: -50,
            description: "Invalid Negative Expense",
            category: "Technology",
         });

      expect(res.status).toBe(400);
   });

   test("GET /expenses returns list of expenses for user", async () => {
      const res = await request(app)
         .get("/expenses")
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
   });

   test("GET /pastentries provides backward compatibility", async () => {
      const res = await request(app)
         .get("/pastentries")
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
   });

   test("GET /expenses?page=1&limit=5 returns paginated payload", async () => {
      const res = await request(app)
         .get("/expenses?page=1&limit=5")
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty("data");
      expect(res.body).toHaveProperty("pagination");
      expect(res.body.pagination.currentPage).toBe(1);
   });

   test("PUT /update/:id updates expense and recalculates delta on user", async () => {
      const res = await request(app)
         .put(`/update/${createdExpenseId}`)
         .set("Authorization", `Bearer ${authToken}`)
         .send({
            price: 350,
            description: "Cloud Server Hosting (Upgraded)",
            category: "Technology",
         });

      expect(res.status).toBe(200);
      expect(res.body.result.price).toBe(350);

      const user = await User.findById(userId);
      expect(user.totalexpenses).toBe(350);
   });

   test("GET /expenses/analytics denies Free user with 403 and allows Pro user with 200", async () => {
      const freeRes = await request(app)
         .get("/expenses/analytics")
         .set("Authorization", `Bearer ${authToken}`);

      expect(freeRes.status).toBe(403);
      expect(freeRes.body.code).toBe("PRO_REQUIRED");

      // Upgrade user to Pro in DB and verify analytics access
      await User.findByIdAndUpdate(userId, { ispremiumuser: true, subscriptionStatus: "PRO" });

      const proRes = await request(app)
         .get("/expenses/analytics")
         .set("Authorization", `Bearer ${authToken}`);

      expect(proRes.status).toBe(200);
      expect(proRes.body).toHaveProperty("categories");
      expect(proRes.body).toHaveProperty("dailyTimeline");
      expect(proRes.body).toHaveProperty("summary");
      expect(proRes.body.summary.totalVolume).toBe(350);
   });

   test("DELETE /deletexpense/:id removes expense and deducts from user total", async () => {
      const res = await request(app)
         .delete(`/deletexpense/${createdExpenseId}`)
         .set("Authorization", `Bearer ${authToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toContain("deleted successfully");

      const user = await User.findById(userId);
      expect(user.totalexpenses).toBe(0);
   });
});
