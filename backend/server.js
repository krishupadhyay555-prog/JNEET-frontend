// ============================================================
//  JNEET+ AI — server.js  (Production v2.0)
//  Entry point ONLY. Sirf DB connect + server start karta hai.
//  Poora Express app + routes ab app.js mein hain (testing ke liye).
// ============================================================

import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import { env } from "./config/env.js";
import { createShutdown } from "./utils/shutdown.js";
import connectDB from "./config/db.js";
import app from "./app.js";
import { startAccountPurgeJob } from "./services/accountPurge.js";
import { startPaymentReconcileJob } from "./services/payments/billing.js";
import { startTelegramQuizJob } from "./services/telegramQuiz.js";

// One forgotten promise must not take the whole server down for every student.
process.on("unhandledRejection", (err) => console.error("[Server] unhandled rejection:", err?.stack ?? err));

const PORT = parseInt(env.PORT, 10) || 5000;

(async () => {
  await connectDB();
  startAccountPurgeJob();
  startPaymentReconcileJob();
  startTelegramQuizJob();

  const server = app.listen(PORT, () => {
    console.log(`✅ Server running in ${env.NODE_ENV} mode on port ${PORT}`);
  });

  const stop = createShutdown({ server, closeDb: () => mongoose.connection.close() });
  process.on("SIGTERM", () => stop("SIGTERM"));
  process.on("SIGINT",  () => stop("SIGINT"));
})();