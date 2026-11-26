const mongoose = require("mongoose");

let dbError = null;

const connectDB = async (uri) => {
   const mongoUri = uri || process.env.MONGO_URL || "mongodb://127.0.0.1:27017/expense_tracker_2";
   try {
      await mongoose.connect(mongoUri, {
         serverSelectionTimeoutMS: 5000,
      });
      dbError = null;
      console.log(`[Database] Connected to MongoDB: ${mongoose.connection.host || "localhost"}`);
      return mongoose.connection;
   } catch (error) {
      dbError = error.message;
      console.warn(`[Database] Connection Notice: ${error.message}`);
      console.log("[Database] To run locally, ensure MongoDB service is active or set MONGO_URL in .env");
      return null;
   }
};

const disconnectDB = async () => {
   try {
      await mongoose.connection.close();
      console.log("[Database] Connection closed cleanly.");
   } catch (error) {
      console.error("[Database] Error closing connection:", error);
   }
};

const getStatus = () => {
   const states = { 0: "disconnected", 1: "connected", 2: "connecting", 3: "disconnecting" };
   return {
      state: states[mongoose.connection.readyState] || "unknown",
      readyState: mongoose.connection.readyState,
      dbError: dbError || undefined,
   };
};

module.exports = {
   connectDB,
   disconnectDB,
   getStatus,
};
