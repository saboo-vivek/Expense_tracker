const crypto = require("crypto");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const Order = require("../models/order");
const User = require("../models/user");

const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID;
const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY;
const CASHFREE_ENV = (process.env.CASHFREE_ENV || "TEST").toUpperCase();
const FRONTEND_BASE_URL = process.env.FRONTEND_BASE_URL || "http://localhost:3000";
const BACKEND_BASE_URL = process.env.BACKEND_BASE_URL || "http://localhost:5000";
const PRO_PLAN_AMOUNT = 1000;

const addOneMonth = (fromDate = new Date()) => {
   const expiry = new Date(fromDate.getTime());
   expiry.setMonth(expiry.getMonth() + 1);
   return expiry;
};

const getCashfreeBaseUrl = () => {
   return CASHFREE_ENV === "PROD" || CASHFREE_ENV === "PRODUCTION"
      ? "https://api.cashfree.com"
      : "https://sandbox.cashfree.com";
};

const getCashfreeHeaders = () => ({
   "Content-Type": "application/json",
   "x-api-version": "2022-09-01",
   "x-client-id": CASHFREE_APP_ID,
   "x-client-secret": CASHFREE_SECRET_KEY,
});

const generateUserToken = (user) => {
   const isPro = !!user.ispremiumuser;
   const payload = {
      _id: user._id,
      name: user.name,
      email: user.email,
      ispremiumuser: isPro,
      subscriptionStatus: isPro ? "PRO" : "FREE",
      ...(isPro && user.premiumExpiry ? { premiumExpiry: new Date(user.premiumExpiry).getTime() } : {}),
   };

   return jwt.sign(payload, process.env.TOKEN_KEY || "secretkey", {
      expiresIn: "30d",
   });
};

/**
 * Verifies Cashfree webhook HMAC-SHA256 signature.
 * Cashfree signs `${timestamp}${rawBody}` with the client secret.
 */
const verifyCashfreeWebhookSignature = (req) => {
   const signature = req.header("x-webhook-signature");
   const timestamp = req.header("x-webhook-timestamp");

   if (!signature || !timestamp) {
      return { valid: false, reason: "Missing webhook signature headers" };
   }

   if (!CASHFREE_SECRET_KEY) {
      return { valid: false, reason: "Payment secret key not configured" };
   }

   const rawBody = req.rawBody || JSON.stringify(req.body);
   const signedPayload = `${timestamp}${rawBody}`;
   const expectedSignature = crypto
      .createHmac("sha256", CASHFREE_SECRET_KEY)
      .update(signedPayload)
      .digest("base64");

   try {
      const sigBuf = Buffer.from(signature);
      const expBuf = Buffer.from(expectedSignature);
      if (sigBuf.length !== expBuf.length) {
         return { valid: false, reason: "Invalid webhook signature" };
      }
      const isMatch = crypto.timingSafeEqual(sigBuf, expBuf);
      return isMatch ? { valid: true } : { valid: false, reason: "Invalid webhook signature" };
   } catch (e) {
      return { valid: false, reason: "Signature verification error" };
   }
};

/**
 * Idempotently activates Pro membership for a verified successful payment.
 */
const activateProForOrder = async (order, userId, cfPaymentId) => {
   const now = new Date();
   const premiumExpiry = addOneMonth(now);

   // Atomic idempotent order update: only transition if not already SUCCESSFUL
   await Order.findOneAndUpdate(
      { _id: order._id, status: { $ne: "SUCCESSFUL" } },
      {
         $set: {
            status: "SUCCESSFUL",
            paymentId: cfPaymentId || order.paymentId,
            verifiedAt: now,
            failureReason: null,
         },
      }
   );

   const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
         $set: {
            ispremiumuser: true,
            subscriptionStatus: "PRO",
            proActivatedAt: now,
            premiumExpiry,
            proTransactionId: cfPaymentId || order.paymentId || order.orderId,
         },
      },
      { new: true }
   ).select("-password");

   return updatedUser;
};

exports.purchasepremium = async (req, res) => {
   try {
      const customer = req.user;

      if (customer.ispremiumuser || customer.subscriptionStatus === "PRO") {
         return res.status(400).json({
            success: false,
            message: "Your account already has an active Pro membership.",
         });
      }

      if (!CASHFREE_APP_ID || !CASHFREE_SECRET_KEY) {
         return res.status(503).json({
            success: false,
            message: "Payment gateway credentials are not configured on the server.",
         });
      }

      const order_id = `ORDER_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

      const orderPayload = {
         order_id,
         order_amount: PRO_PLAN_AMOUNT,
         order_currency: "INR",
         customer_details: {
            customer_id: customer._id.toString(),
            customer_email: customer.email,
            customer_phone: "9999999999",
         },
         order_meta: {
            return_url: `${FRONTEND_BASE_URL}/payment-status?order_id=${order_id}`,
            notify_url: `${BACKEND_BASE_URL}/purchase/webhook`,
         },
      };

      const response = await axios.post(`${getCashfreeBaseUrl()}/pg/orders`, orderPayload, {
         headers: getCashfreeHeaders(),
      });

      const newOrder = new Order({
         orderId: order_id,
         paymentSessionId: response.data.payment_session_id,
         amount: PRO_PLAN_AMOUNT,
         currency: "INR",
         status: "PENDING",
         userId: customer._id,
      });
      await newOrder.save();

      return res.status(201).json({
         success: true,
         payment_session_id: response.data.payment_session_id,
         order_id,
         amount: PRO_PLAN_AMOUNT,
         currency: "INR",
      });
   } catch (error) {
      console.error("Order creation error:", {
         message: error.message,
         response: error.response?.data,
      });
      return res.status(500).json({
         success: false,
         message: "Failed to create payment order",
         error: error.response?.data?.message || error.message,
      });
   }
};

exports.updatetransactionstatus = async (req, res) => {
   try {
      const { order_id, cancelled } = req.body;
      const userId = req.user._id;

      if (!order_id) {
         return res.status(400).json({ success: false, message: "order_id is required" });
      }

      // Enforce order ownership
      const order = await Order.findOne({ orderId: order_id, userId });
      if (!order) {
         return res.status(404).json({ success: false, message: "Order not found or unauthorized" });
      }

      // Idempotent return if order was already verified & activated (e.g. via webhook)
      if (order.status === "SUCCESSFUL") {
         const user = await User.findById(userId).select("-password");
         const token = generateUserToken(user);
         return res.status(200).json({
            success: true,
            alreadyProcessed: true,
            message: "Pro membership is active.",
            token,
            user,
         });
      }

      // Handle explicit cancellation before checking Cashfree
      if (cancelled === true) {
         await Order.updateOne(
            { _id: order._id, status: "PENDING" },
            { $set: { status: "CANCELLED", failureReason: "User cancelled checkout" } }
         );
         const user = await User.findById(userId).select("-password");
         return res.status(200).json({
            success: false,
            status: "CANCELLED",
            message: "Payment was cancelled. Your account remains unchanged.",
            user,
         });
      }

      // Verify payment status directly with Cashfree API
      const response = await axios.get(`${getCashfreeBaseUrl()}/pg/orders/${order_id}/payments`, {
         headers: getCashfreeHeaders(),
      });

      const payments = Array.isArray(response.data) ? response.data : [];
      const successfulPayment = payments.find(
         (p) => p.payment_status === "SUCCESS" && Number(p.payment_amount || order.amount) >= order.amount
      );

      if (successfulPayment) {
         const updatedUser = await activateProForOrder(order, userId, successfulPayment.cf_payment_id);
         const token = generateUserToken(updatedUser);
         return res.status(200).json({
            success: true,
            status: "SUCCESSFUL",
            message: "Payment verified! Pro membership activated.",
            token,
            user: updatedUser,
         });
      }

      // Determine non-success status without ever revoking an already-active Pro membership
      const hasFailed = payments.some((p) => p.payment_status === "FAILED");
      const hasDropped = payments.some((p) => p.payment_status === "USER_DROPPED" || p.payment_status === "CANCELLED");
      const nextStatus = hasDropped ? "CANCELLED" : hasFailed ? "FAILED" : "PENDING";

      if (nextStatus !== "PENDING") {
         await Order.updateOne(
            { _id: order._id, status: "PENDING" },
            {
               $set: {
                  status: nextStatus,
                  failureReason: payments[0]?.payment_message || `Payment ${nextStatus.toLowerCase()}`,
               },
            }
         );
      }

      const currentUser = await User.findById(userId).select("-password");
      return res.status(200).json({
         success: false,
         status: nextStatus,
         message:
            nextStatus === "PENDING"
               ? "Payment is still pending confirmation."
               : "Payment was not completed. Pro membership was not activated.",
         user: currentUser,
      });
   } catch (error) {
      console.error("Transaction status error:", {
         message: error.message,
         response: error.response?.data,
      });
      return res.status(500).json({
         success: false,
         message: "Failed to verify payment status",
         error: error.response?.data?.message || error.message,
      });
   }
};

exports.webhookHandler = async (req, res) => {
   try {
      const sigCheck = verifyCashfreeWebhookSignature(req);
      if (!sigCheck.valid) {
         return res.status(401).json({ success: false, status: "unauthorized", message: sigCheck.reason });
      }

      // Cashfree v2022-09-01 webhook structure supports both nested `data` and flat payloads
      const orderId = req.body?.data?.order?.order_id || req.body?.orderId;
      const paymentId = req.body?.data?.payment?.cf_payment_id || req.body?.paymentId;
      const paymentStatus = req.body?.data?.payment?.payment_status || req.body?.paymentStatus;

      if (!orderId) {
         return res.status(400).json({ success: false, status: "bad_request", message: "Missing orderId" });
      }

      const order = await Order.findOne({ orderId });
      if (!order) {
         return res.status(404).json({ success: false, status: "not_found", message: "Order not found" });
      }

      // Idempotency guard
      if (order.status === "SUCCESSFUL") {
         return res.status(200).json({ success: true, status: "already_processed" });
      }

      if (paymentStatus && paymentStatus !== "SUCCESS") {
         const mappedStatus = paymentStatus === "USER_DROPPED" ? "CANCELLED" : "FAILED";
         await Order.updateOne(
            { _id: order._id, status: "PENDING" },
            { $set: { status: mappedStatus, failureReason: `Webhook status: ${paymentStatus}` } }
         );
         return res.status(200).json({ success: true, status: "recorded_non_success" });
      }

      // Independently verify payment with Cashfree API
      const verifyUrl = paymentId
         ? `${getCashfreeBaseUrl()}/pg/orders/${orderId}/payments/${paymentId}`
         : `${getCashfreeBaseUrl()}/pg/orders/${orderId}/payments`;

      const paymentResponse = await axios.get(verifyUrl, {
         headers: getCashfreeHeaders(),
      });

      const paymentData = Array.isArray(paymentResponse.data)
         ? paymentResponse.data.find((p) => p.payment_status === "SUCCESS")
         : paymentResponse.data;

      if (!paymentData || paymentData.payment_status !== "SUCCESS") {
         return res.status(400).json({ success: false, status: "invalid", message: "Payment not verified as SUCCESS" });
      }

      await activateProForOrder(order, order.userId, paymentData.cf_payment_id || paymentId);

      return res.status(200).json({ success: true, status: "processed" });
   } catch (error) {
      console.error("Webhook error:", error.message);
      return res.status(500).json({ success: false, status: "error" });
   }
};

exports.getOrderHistory = async (req, res) => {
   try {
      const orders = await Order.find({ userId: req.user._id })
         .select("orderId paymentId amount currency status verifiedAt createdAt")
         .sort({ createdAt: -1 })
         .limit(20);

      return res.status(200).json({ success: true, orders });
   } catch (error) {
      console.error("Error fetching order history:", error);
      return res.status(500).json({ success: false, message: "Failed to load transaction history" });
   }
};
