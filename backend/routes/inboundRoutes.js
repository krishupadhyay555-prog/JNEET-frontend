// ImprovMX webhook: POST /api/inbound/improvmx/<IMPROVMX_WEBHOOK_TOKEN>?attachments=false
// The secret token in the path is the auth (only ImprovMX knows it). Always 200
// for a valid token so ImprovMX never retries and never double-sends.
import express from "express";
import crypto from "node:crypto";
import { handleInbound } from "../services/inboundMail.js";

const router = express.Router();
const sameToken = (a, b) => {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

router.post("/improvmx/:token", express.json({ limit: "3mb" }), async (req, res) => {
  const secret = process.env.IMPROVMX_WEBHOOK_TOKEN || "";
  if (secret.length < 24 || !sameToken(req.params.token, secret)) return res.status(404).json({ success: false, error: "Not found." });
  try {
    const r = await handleInbound(req.body);
    if (!r.replied) console.log(`[inbound] no auto-reply: ${r.reason}`);
  } catch (err) {
    console.error("[inbound] auto-reply failed:", err.message);
  }
  return res.status(200).json({ ok: true });
});

export default router;
