const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");
const User = require("../models/user");

describe("Authentication API Endpoints", () => {
   const testUser = {
      name: "Test Auditor",
      email: `audit_${Date.now()}@vantage.local`,
      password: "SecurePassword123!",
   };

   let authToken = null;

   beforeAll(async () => {
      if (mongoose.connection.readyState === 0) {
         await mongoose.connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/expense_tracker_test");
      }
   });

   afterAll(async () => {
      await User.deleteMany({ email: { $regex: /audit_/ } });
      await mongoose.connection.close();
   });

   test("POST /signup registers a new user with 201", async () => {
      const res = await request(app).post("/signup").send(testUser);
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain("Signed up successfully");
   });

   test("POST /signup rejects duplicate email registration with 403", async () => {
      const res = await request(app).post("/signup").send(testUser);
      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain("already exists");
   });

   test("POST /signup validates required fields with 400", async () => {
      const res = await request(app).post("/signup").send({ email: "invalid@vantage.local" });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
   });

   test("POST /login authenticates user and returns JWT token with 200", async () => {
      const res = await request(app).post("/login").send({
         email: testUser.email,
         password: testUser.password,
      });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body).toHaveProperty("token");
      expect(res.body.user.email).toBe(testUser.email.toLowerCase());
      authToken = res.body.token;
   });

   test("POST /login rejects invalid password with 401", async () => {
      const res = await request(app).post("/login").send({
         email: testUser.email,
         password: "WrongPassword999",
      });
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain("Invalid credentials");
   });

   test("GET /user/me returns current user profile when authenticated", async () => {
      const res = await request(app)
         .get("/user/me")
         .set("Authorization", `Bearer ${authToken}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toBe(testUser.email.toLowerCase());
      expect(res.body.user).not.toHaveProperty("password");
   });

   test("GET /user/me denies access without token with 401", async () => {
      const res = await request(app).get("/user/me");
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
   });
});
