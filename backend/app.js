const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const { connectDB, disconnectDB, getStatus } = require("./config/db");
const { errorHandler, notFound } = require("./middleware/errorHandler");
const SeedService = require("./services/seedService");

const app = express();

const authRoutes = require("./routes/auth");
const expenseRoutes = require("./routes/expense");
const purchaseRoutes = require("./routes/purchase");
const premiumRoutes = require("./routes/premium");
const passwordRoute = require("./routes/password");
const budgetRoutes = require("./routes/budget");
const recurringRoutes = require("./routes/recurring");
const supportRoutes = require("./routes/support");

// Ensure access log stream writes safely
const logDirectory = path.join(__dirname, "logs");
if (!fs.existsSync(logDirectory)) {
   try {
      fs.mkdirSync(logDirectory, { recursive: true });
   } catch (e) {
      // fallback
   }
}
const accesslogstream = fs.createWriteStream(
   path.join(fs.existsSync(logDirectory) ? logDirectory : __dirname, "access.log"),
   { flag: "a" }
);

// Security & Parsing Middleware
app.use(
   cors({
      origin: true,
      credentials: true,
      exposedHeaders: ["Authorization"],
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
   })
);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(morgan("combined", { stream: accesslogstream }));
app.use(
   express.json({
      verify: (req, res, buf) => {
         req.rawBody = buf.toString("utf8");
      },
   })
);

// Uptime and Health Diagnostic Route
app.get("/health", (req, res) => {
   const dbStatus = getStatus();
   return res.status(200).json({
      status: "operational",
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      database: dbStatus.state,
      dbError: dbStatus.dbError,
   });
});

// Primary Feature Routes
app.use(authRoutes);
app.use(expenseRoutes);
app.use(purchaseRoutes);
app.use(premiumRoutes);
app.use(passwordRoute);
app.use(budgetRoutes);
app.use(recurringRoutes);
app.use(supportRoutes);

// 404 & Centralized Error Handlers
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.BACKEND_PORT || 5000;

let server = null;

if (require.main === module) {
   server = app.listen(PORT, async () => {
      console.log(`[EasyKhata] Backend server active on port ${PORT}`);
      const conn = await connectDB();
      if (conn) {
         try {
            const seedResults = await SeedService.ensureDemoAccountsSeeded();
            console.log("[Seed] Demo accounts verified:", JSON.stringify(seedResults));
         } catch (seedErr) {
            console.warn("[Seed] Auto-seed notice:", seedErr.message);
         }
      }
   });

   // Graceful Shutdown
   const gracefulShutdown = async (signal) => {
      console.log(`\n[Vantage] Received ${signal}. Commencing graceful shutdown...`);
      if (server) {
         server.close(async () => {
            console.log("[Vantage] HTTP server closed.");
            await disconnectDB();
            process.exit(0);
         });
      } else {
         await disconnectDB();
         process.exit(0);
      }
   };

   process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
   process.on("SIGINT", () => gracefulShutdown("SIGINT"));
}

module.exports = app;
