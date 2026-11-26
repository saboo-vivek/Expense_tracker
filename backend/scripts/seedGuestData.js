const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const { connectDB, disconnectDB } = require("../config/db");
const SeedService = require("../services/seedService");

async function runSeed() {
   const force = process.argv.includes("--force") || !process.argv.includes("--if-empty");
   const conn = await connectDB();
   if (!conn) {
      console.error("[Seed] Could not connect to MongoDB.");
      process.exit(1);
   }

   const results = await SeedService.ensureDemoAccountsSeeded({ force });
   console.log("[Seed] Completed:", JSON.stringify(results, null, 2));
   await disconnectDB();
}

runSeed().catch((err) => {
   console.error("[Seed] Error:", err);
   process.exit(1);
});
