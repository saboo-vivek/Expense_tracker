const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../app");
const User = require("../models/user");
const ForgotPassword = require("../models/forgotpassword");

describe("Forgot Password & Settings Change Password API", () => {
   const testEmail = `pw_test_${Date.now()}@easykhata.local`;
   const initialPassword = "InitialPassword123!";
   const resetViaLinkPassword = "ResetViaLink456!";
   const changedInSettingsPassword = "ChangedInSettings789!";
   let userId = null;
   let authToken = null;
   let resetUuid = null;

   beforeAll(async () => {
      if (mongoose.connection.readyState === 0) {
         await mongoose.connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/expense_tracker_test");
      }

      await request(app).post("/signup").send({
         name: "Password Tester",
         email: testEmail,
         password: initialPassword,
      });

      const loginRes = await request(app).post("/login").send({
         email: testEmail,
         password: initialPassword,
      });

      authToken = loginRes.body.token;
      userId = loginRes.body.user.id;
   });

   afterAll(async () => {
      await ForgotPassword.deleteMany({ userId });
      await User.deleteOne({ _id: userId });
      await mongoose.connection.close();
   });

   test("1. POST /password/forgotpassword validates email and returns 404 for unknown user", async () => {
      const badRes = await request(app).post("/password/forgotpassword").send({ email: "invalid-email" });
      expect(badRes.status).toBe(400);

      const missingRes = await request(app).post("/password/forgotpassword").send({ email: "unknown@easykhata.local" });
      expect(missingRes.status).toBe(404);
   });

   test("2. POST /password/forgotpassword generates active reset token for existing user", async () => {
      const res = await request(app)
         .post("/password/forgotpassword")
         .send({ email: testEmail.toUpperCase() });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.resetPath).toContain("/resetpassword/");
      resetUuid = res.body.resetPath.split("/resetpassword/")[1];
      expect(resetUuid).toBeTruthy();
   });

   test("3. GET /password/verify/:uuid validates active reset token", async () => {
      const validRes = await request(app).get(`/password/verify/${resetUuid}`);
      expect(validRes.status).toBe(200);
      expect(validRes.body.success).toBe(true);

      const invalidRes = await request(app).get("/password/verify/nonexistent-uuid");
      expect(invalidRes.status).toBe(404);
   });

   test("4. POST /password/update/:uuid updates password once and blocks reuse", async () => {
      const shortRes = await request(app).post(`/password/update/${resetUuid}`).send({ password: "123" });
      expect(shortRes.status).toBe(400);

      const okRes = await request(app).post(`/password/update/${resetUuid}`).send({ password: resetViaLinkPassword });
      expect(okRes.status).toBe(200);
      expect(okRes.body.success).toBe(true);

      // Reusing same UUID fails
      const reuseRes = await request(app).post(`/password/update/${resetUuid}`).send({ password: "AnotherPassword1!" });
      expect(reuseRes.status).toBe(400);

      // Login succeeds with new password
      const loginRes = await request(app).post("/login").send({
         email: testEmail,
         password: resetViaLinkPassword,
      });
      expect(loginRes.status).toBe(200);
      authToken = loginRes.body.token;
   });

   test("5. POST /password/change requires auth, validates current password, and updates password", async () => {
      const unauthRes = await request(app).post("/password/change").send({
         currentPassword: resetViaLinkPassword,
         newPassword: changedInSettingsPassword,
         confirmPassword: changedInSettingsPassword,
      });
      expect(unauthRes.status).toBe(401);

      const wrongCurrent = await request(app)
         .post("/password/change")
         .set("Authorization", `Bearer ${authToken}`)
         .send({
            currentPassword: "WrongPassword999!",
            newPassword: changedInSettingsPassword,
            confirmPassword: changedInSettingsPassword,
         });
      expect(wrongCurrent.status).toBe(401);

      const mismatchRes = await request(app)
         .post("/password/change")
         .set("Authorization", `Bearer ${authToken}`)
         .send({
            currentPassword: resetViaLinkPassword,
            newPassword: changedInSettingsPassword,
            confirmPassword: "DifferentPassword!",
         });
      expect(mismatchRes.status).toBe(400);

      const okRes = await request(app)
         .post("/password/change")
         .set("Authorization", `Bearer ${authToken}`)
         .send({
            currentPassword: resetViaLinkPassword,
            newPassword: changedInSettingsPassword,
            confirmPassword: changedInSettingsPassword,
         });
      expect(okRes.status).toBe(200);
      expect(okRes.body.success).toBe(true);

      // Verify login with changed password
      const loginRes = await request(app).post("/login").send({
         email: testEmail,
         password: changedInSettingsPassword,
      });
      expect(loginRes.status).toBe(200);
   });
});
