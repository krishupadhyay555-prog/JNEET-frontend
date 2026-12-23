// ============================================================
//  JNEET+ AI — app.js  (v4 — security hardening)
//  - trust proxy is set FIRST so req.ip (rate limits) is the real client
//  - JSON only, 256kb body cap (urlencoded parsing removed: no form posts)
//  - request id + path-only access log
//  - trusted-Origin check on state-changing requests (CSRF layer 2)
//  - baseline per-IP limiter on every /api route, per-user on data routes
//  - /health reveals nothing but ok/degraded
//  - 5xx errors never leak err.message; they carry a request id instead
//  - /api/upload is intentionally NOT mounted (nothing in the product uses
//    it, and an open authenticated upload endpoint is a free-storage and
//    abuse hole). Re-enable only with an admin check + size/type limits.
// ============================================================

import express      from "express";
import cors         from "cors";
import cookieParser from "cookie-parser";
import mongoose     from "mongoose";

import { env } from "./config/env.js";
import { helmetMiddleware, sanitizeMiddleware } from "./middleware/security.js";
import { requestId, accessLog, requireTrustedOrigin } from "./middleware/requestContext.js";
import { apiLimiter, userLimiter, heavyLimiter } from "./limiters/generalLimiter.js";
import { protect } from "./middleware/authMiddleware.js";

import authRoutes    from "./routes/authRoutes.js";
import aiRoutes      from "./routes/aiRoutes.js";
import chatRoutes    from "./routes/chatRoutes.js";
import userRoutes    from "./routes/userRoutes.js";
import wmsRoutes     from "./routes/wmsRoutes.js";
import testRoutes    from "./routes/testRoutes.js";
import notesRoutes   from "./routes/notesRoutes.js";
import oneshotRoutes from "./routes/oneshotRoutes.js";
import pyqRoutes     from "./routes/pyqRoutes.js";
import growthRoutes from "./routes/growthRoutes.js";
import allIndiaRoutes from "./routes/allIndiaRoutes.js";
import recapRoutes   from "./routes/recapRoutes.js";
import consentRoutes from "./routes/consentRoutes.js";
import referralRoutes from "./routes/referralRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import adminRoutes   from "./routes/adminRoutes.js";
import inboundRoutes from "./routes/inboundRoutes.js";
import supportRoutes from "./routes/supportRoutes.js";
import freeMockRoutes from "./routes/freeMockRoutes.js";
import mistakeRoutes from "./routes/mistakeRoutes.js";
import bookmarkRoutes from "./routes/bookmarkRoutes.js";
import pyqExplainRoutes from "./routes/pyqExplainRoutes.js";
import { getPublicStats } from "./controllers/publicController.js";
import { requireAdmin } from "./middleware/admin.js";

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

const allowedOrigins = [
  // Local dev origins are never trusted in production (cross-site cookie).
  ...(env.NODE_ENV === "production" ? [] : ["http://localhost:5173", "http://localhost:3000"]),
  ...(env.FRONTEND_URL ? env.FRONTEND_URL.split(",") : []),
]
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

app.use(requestId);
app.use(accessLog);
app.use(helmetMiddleware);

app.use(
  cors({
    origin: (origin, callback) => {
      const normalizedOrigin = origin?.replace(/\/$/, "");
      if (!origin || allowedOrigins.includes(normalizedOrigin)) {
        callback(null, true);
      } else {
        callback(new Error("CORS: Origin is not allowed."));
      }
    },
    credentials: true,
    methods:     ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Accept", "X-App-Shell"],
    exposedHeaders: ["X-Request-Id", "Retry-After"],
    maxAge: 600,
  })
);

// The Razorpay webhook needs the exact raw bytes to check its signature,
// so the JSON parser skips that one path (paymentRoutes reads it raw).
const jsonParser = express.json({ limit: "256kb" });
// The ImprovMX inbound webhook parses its own (bigger) JSON body.
app.use((req, res, next) => (req.path === "/api/payments/webhook" || req.path.startsWith("/api/inbound/") ? next() : jsonParser(req, res, next)));
app.use(cookieParser(env.COOKIE_SECRET));
app.use(sanitizeMiddleware);

// ── Health (public, reveals nothing) ───────────────────────────
app.get("/health", (req, res) => {
  const ok = mongoose.connection.readyState === 1;
  res.status(ok ? 200 : 503).json({ status: ok ? "ok" : "degraded" });
});

// ── API ────────────────────────────────────────────────────────
app.use("/api", apiLimiter);
app.use("/api", requireTrustedOrigin(allowedOrigins));

app.use("/api/auth",    authRoutes);     // own OTP/login limiters inside
app.use("/api/consent", consentRoutes);  // own limiters inside
app.use("/api/ai",      aiRoutes);       // own AI limiter inside
app.use("/api/chat",    protect, userLimiter, chatRoutes);
app.use("/api/user",    userRoutes);
app.use("/api/wms",     protect, userLimiter, wmsRoutes);
app.use("/api/test/start-full", protect, heavyLimiter); // expensive: generating a full paper
app.use("/api/test",    protect, userLimiter, testRoutes);
app.use("/api/notes",   protect, userLimiter, notesRoutes);
app.use("/api/oneshot", protect, userLimiter, oneshotRoutes);
app.use("/api/pyq",     protect, userLimiter, pyqRoutes);
app.use("/api/all-india/:mockId/start", protect, heavyLimiter); // copies a full paper
app.use("/api/all-india", protect, userLimiter, allIndiaRoutes);
app.use("/api/recap",   protect, userLimiter, recapRoutes);
app.use("/api/growth-coach", protect, userLimiter, growthRoutes);
app.use("/api/mistakes", protect, userLimiter, mistakeRoutes);
app.use("/api/bookmarks", protect, userLimiter, bookmarkRoutes);   // question bookmarks (Notes → Bookmarks)
app.use("/api/pyq-explain", protect, heavyLimiter, pyqExplainRoutes);
app.use("/api/admin",   protect, userLimiter, requireAdmin, adminRoutes); // founder only (ADMIN_EMAILS)
app.use("/api/referral", referralRoutes);  // invite friends (own limiters inside)
app.use("/api/payments", paymentRoutes);  // web-only checkout; own auth/limiters inside
app.use("/api/free-mock", freeMockRoutes);  // public Free Quick Mock (guest cookie, captcha, own limiters)
app.use("/api/inbound", inboundRoutes);     // ImprovMX → auto-reply (secret token in path)
app.use("/api/support", supportRoutes);     // public Contact form (captcha + own limiter)
app.get("/api/public/stats", getPublicStats); // public numbers for the home / About pages

app.use((req, res) => {
  res.status(404).json({ success: false, error: "Not found." });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const isProd = env.NODE_ENV === "production";

  console.error(`[Error] ${req.id} ${req.method} ${req.path}`, {
    message: err.message,
    stack:   isProd ? undefined : err.stack,
    user:    req.user?.id ?? "unauthenticated",
  });

  if (err.message?.startsWith("CORS:")) {
    return res.status(403).json({ success: false, error: "Request origin is not allowed." });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ success: false, error: "Request is too large." });
  }
  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({ success: false, error: "Malformed request body." });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ success: false, error: "Invalid ID format in request." });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, error: "A record with these details already exists." });
  }
  if (err.name === "ValidationError") {
    // Mongoose's own wording ("Path `x` is required.") is developer jargon.
    const messages = Object.values(err.errors).map((e) => e.message)
      .map((m) => (/^Path `|^Cast to|^Validator failed/.test(m) ? "Some details are missing or invalid" : m));
    const text = [...new Set(messages)].map((m) => m.replace(/\.$/, "")).join(". ");
    return res.status(400).json({ success: false, error: `${text}.` });
  }
  if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    return res.status(401).json({ success: false, error: "Invalid or expired session. Please login again." });
  }

  const status = Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode < 600
    ? err.statusCode
    : 500;

  if (status >= 500) {
    return res.status(status).json({
      success: false,
      error: "Something went wrong on our side. Please try again.",
      requestId: req.id,
    });
  }
  // Only messages we wrote on purpose (errors carrying a statusCode) reach students.
  const own = Number.isInteger(err.statusCode) && typeof err.message === "string" && err.message.length <= 180
    && !/Error:|E11000|ECONN|mongo|at \S+ \(/i.test(err.message);
  return res.status(status).json({ success: false, error: own ? err.message : "Request failed. Please try again." });
});

export default app;
