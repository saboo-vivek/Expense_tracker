const request = require("supertest");
const app = require("../app");
const mongoose = require("mongoose");

describe("System Diagnostic & Health Routes", () => {
   beforeAll(async () => {
      if (mongoose.connection.readyState === 0) {
         await mongoose.connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/expense_tracker_test");
      }
   });

   afterAll(async () => {
      await mongoose.connection.close();
   });

   test("GET /health returns 200 with operational status", async () => {
      const res = await request(app).get("/health");
      expect(res.status).toBe(200);
      expect(res.body.status).toBe("operational");
      expect(res.body).toHaveProperty("uptime");
      expect(res.body).toHaveProperty("database");
   });

   test("GET /api/unknown-route returns 404 with error message", async () => {
      const res = await request(app).get("/api/unknown-route");
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain("Endpoint not found");
   });
});
