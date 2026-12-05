// Records every /api/admin request in AdminAudit when the response ends.
import crypto from "crypto";
import AdminAudit from "../models/AdminAudit.js";
import { env } from "../config/env.js";

const hashIp = (ip) => (ip ? crypto.createHmac("sha256", env.JWT_SECRET).update(String(ip)).digest("hex").slice(0, 16) : null);

export function auditAdmin(req, res, next) {
  res.on("finish", () => {
    const route = req.route?.path ? `${req.baseUrl}${req.route.path}` : `${req.baseUrl}${req.path}`;
    const target = Object.values(req.params ?? {})[0] ?? null;
    AdminAudit.create({ adminId: req.user?.id, method: req.method, path: route.slice(0, 200), target: target ? String(target).slice(0, 64) : null,
      status: res.statusCode, ipHash: hashIp(req.ip) }).catch((e) => console.error("[admin-audit]", e.message));
  });
  next();
}
