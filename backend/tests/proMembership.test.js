const crypto = require("crypto");
const request = require("supertest");
const axios = require("axios");
const mongoose = require("mongoose");
const app = require("../app");
const User = require("../models/user");
const Order = require("../models/order");
const Contact = require("../models/contactus");

jest.mock("axios");

describe("Pro Membership, Payment Verification, Access Control & Support API", () => {
   let freeToken = null;
   let freeUserId = null;
   const freeEmail = `pro_test_${Date.now()}@khatamkitaab.local`;

   beforeAll(async () => {
      if (mongoose.connection.readyState === 0) {
         await mongoose.connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/expense_tracker_test");
      }

      await request(app).post("/signup").send({
         name: "Pro Tester",
         email: freeEmail,
         password: "TestPassword123!",
      });

      const loginRes = await request(app).post("/login").send({
         email: freeEmail,
         password: "TestPassword123!",
      });

      freeToken = loginRes.body.token;
      freeUserId = loginRes.body.user.id;
   });

   afterAll(async () => {
      await Order.deleteMany({ userId: freeUserId });
      await Contact.deleteMany({ userId: freeUserId });
      await User.deleteOne({ _id: freeUserId });
      await mongoose.connection.close();
   });

   afterEach(() => {
      jest.clearAllMocks();
   });

   test("1. Free user has default FREE membership status", async () => {
      const res = await request(app)
         .get("/user/me")
         .set("Authorization", `Bearer ${freeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.user.ispremiumuser).toBe(false);
      expect(res.body.user.subscriptionStatus).toBe("FREE");
   });

   test("2. Unauthenticated user cannot access protected Pro or analytics endpoints", async () => {
      const r1 = await request(app).get("/expenses/analytics");
      const r2 = await request(app).get("/purchase/premium");
      const r3 = await request(app).get("/purchase/orders");
      expect(r1.status).toBe(401);
      expect(r2.status).toBe(401);
      expect(r3.status).toBe(401);
   });

   test("3. Free user is blocked from protected Analytics API with 403", async () => {
      const res = await request(app)
         .get("/expenses/analytics")
         .set("Authorization", `Bearer ${freeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.code).toBe("PRO_REQUIRED");
   });

   test("4. Invalid webhook signature does not activate Pro", async () => {
      const orderId = `ORDER_WEBHOOK_BAD_${Date.now()}`;
      await Order.create({
         orderId,
         userId: freeUserId,
         amount: 1000,
         status: "PENDING",
      });

      const res = await request(app)
         .post("/purchase/webhook")
         .set("x-webhook-signature", "invalid_forged_signature")
         .set("x-webhook-timestamp", String(Date.now()))
         .send({ orderId, paymentId: "CF_BAD_1", paymentStatus: "SUCCESS" });

      expect(res.status).toBe(401);
      const user = await User.findById(freeUserId);
      expect(user.ispremiumuser).toBe(false);
      expect(user.subscriptionStatus).toBe("FREE");
   });

   test("5. Failed or cancelled payments do not activate Pro", async () => {
      const orderId = `ORDER_FAIL_${Date.now()}`;
      await Order.create({
         orderId,
         userId: freeUserId,
         amount: 1000,
         status: "PENDING",
      });

      axios.get.mockResolvedValueOnce({
         data: [{ cf_payment_id: "CF_FAIL_1", payment_status: "FAILED", payment_amount: 1000 }],
      });

      const failRes = await request(app)
         .post("/purchase/updatetransactionstatus")
         .set("Authorization", `Bearer ${freeToken}`)
         .send({ order_id: orderId });

      expect(failRes.status).toBe(200);
      expect(failRes.body.success).toBe(false);
      expect(failRes.body.status).toBe("FAILED");

      const user = await User.findById(freeUserId);
      expect(user.ispremiumuser).toBe(false);

      // Cancelled checkout
      const cancelOrderId = `ORDER_CANCEL_${Date.now()}`;
      await Order.create({
         orderId: cancelOrderId,
         userId: freeUserId,
         amount: 1000,
         status: "PENDING",
      });

      const cancelRes = await request(app)
         .post("/purchase/updatetransactionstatus")
         .set("Authorization", `Bearer ${freeToken}`)
         .send({ order_id: cancelOrderId, cancelled: true });

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.success).toBe(false);
      expect(cancelRes.body.status).toBe("CANCELLED");
   });

   test("6. Verified payment activates Pro, is idempotent, and unlocks Analytics API", async () => {
      axios.post.mockResolvedValueOnce({
         data: { payment_session_id: "session_test_123" },
      });

      const createRes = await request(app)
         .get("/purchase/premium")
         .set("Authorization", `Bearer ${freeToken}`);

      expect(createRes.status).toBe(201);
      const { order_id } = createRes.body;

      axios.get.mockResolvedValueOnce({
         data: [{ cf_payment_id: "CF_PAY_999", payment_status: "SUCCESS", payment_amount: 1000 }],
      });

      const verifyRes = await request(app)
         .post("/purchase/updatetransactionstatus")
         .set("Authorization", `Bearer ${freeToken}`)
         .send({ order_id });

      expect(verifyRes.status).toBe(200);
      expect(verifyRes.body.success).toBe(true);
      expect(verifyRes.body.user.ispremiumuser).toBe(true);
      expect(verifyRes.body.user.subscriptionStatus).toBe("PRO");
      expect(verifyRes.body.token).toBeTruthy();

      const proToken = verifyRes.body.token;

      // Idempotent second verification call
      const dupRes = await request(app)
         .post("/purchase/updatetransactionstatus")
         .set("Authorization", `Bearer ${proToken}`)
         .send({ order_id });

      expect(dupRes.status).toBe(200);
      expect(dupRes.body.alreadyProcessed).toBe(true);
      expect(axios.get).toHaveBeenCalledTimes(1); // Did not re-call Cashfree

      // Pro user can now access Analytics API
      const analyticsRes = await request(app)
         .get("/expenses/analytics")
         .set("Authorization", `Bearer ${proToken}`);

      expect(analyticsRes.status).toBe(200);
      expect(analyticsRes.body).toHaveProperty("summary");
   });

   test("7. Valid HMAC webhook signature activates Pro and handles duplicate webhooks idempotently", async () => {
      // Create a second free user to test webhook-driven activation
      const email2 = `webhook_user_${Date.now()}@khatamkitaab.local`;
      await request(app).post("/signup").send({
         name: "Webhook User",
         email: email2,
         password: "TestPassword123!",
      });
      const login2 = await request(app).post("/login").send({ email: email2, password: "TestPassword123!" });
      const userId2 = login2.body.user.id;

      const orderId = `ORDER_WH_OK_${Date.now()}`;
      await Order.create({
         orderId,
         userId: userId2,
         amount: 1000,
         status: "PENDING",
      });

      const payloadObj = { orderId, paymentId: "CF_WH_777", paymentStatus: "SUCCESS" };
      const rawBody = JSON.stringify(payloadObj);
      const timestamp = String(Date.now());
      const secret = process.env.CASHFREE_SECRET_KEY;
      const validSig = crypto.createHmac("sha256", secret).update(`${timestamp}${rawBody}`).digest("base64");

      axios.get.mockResolvedValueOnce({
         data: { cf_payment_id: "CF_WH_777", payment_status: "SUCCESS", payment_amount: 1000 },
      });

      const whRes = await request(app)
         .post("/purchase/webhook")
         .set("Content-Type", "application/json")
         .set("x-webhook-signature", validSig)
         .set("x-webhook-timestamp", timestamp)
         .send(rawBody);

      expect(whRes.status).toBe(200);
      expect(whRes.body.status).toBe("processed");

      const updatedUser2 = await User.findById(userId2);
      expect(updatedUser2.ispremiumuser).toBe(true);
      expect(updatedUser2.subscriptionStatus).toBe("PRO");

      // Duplicate webhook delivery
      const dupWh = await request(app)
         .post("/purchase/webhook")
         .set("Content-Type", "application/json")
         .set("x-webhook-signature", validSig)
         .set("x-webhook-timestamp", timestamp)
         .send(rawBody);

      expect(dupWh.status).toBe(200);
      expect(dupWh.body.status).toBe("already_processed");

      await Order.deleteMany({ userId: userId2 });
      await User.deleteOne({ _id: userId2 });
   });

   test("8. Support requests are validated and saved with user association", async () => {
      const badRes = await request(app)
         .post("/support")
         .set("Authorization", `Bearer ${freeToken}`)
         .send({
            name: "Pro Tester",
            email: "not-an-email",
            subject: "Help",
            category: "Technical Issue",
            message: "Too short",
         });

      expect(badRes.status).toBe(400);
      expect(badRes.body.success).toBe(false);

      const okRes = await request(app)
         .post("/support")
         .set("Authorization", `Bearer ${freeToken}`)
         .send({
            name: "Pro Tester",
            email: freeEmail,
            subject: "Billing Question",
            category: "Payment Issue",
            message: "Testing support ticket persistence and validation flow.",
         });

      expect(okRes.status).toBe(201);
      expect(okRes.body.success).toBe(true);
      expect(okRes.body.ticket.category).toBe("Payment Issue");

      const savedTicket = await Contact.findById(okRes.body.ticket.id);
      expect(savedTicket).not.toBeNull();
      expect(String(savedTicket.userId)).toBe(String(freeUserId));
   });
});
