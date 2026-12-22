// ============================================================
//  JNEET+ AI — api/axiosInstance.js  (Production v2.0)
//  KEY CHANGES:
//    - withCredentials: true  → sends httpOnly cookies on every request
//    - NO localStorage token read/write — backend manages auth via cookies
//    - Vite proxy handles /api → http://localhost:5000 in development
//    - Graceful 401 handling: fires custom event instead of hard redirect
// ============================================================

import axios from "axios";
import { isAppShell } from "../utils/appShell.js";
import { shieldError } from "../utils/safeError.js";

// In development, Vite proxy routes /api → http://localhost:5000
// In production, set VITE_API_BASE_URL to your backend origin
const baseURL = import.meta.env.DEV
  ? "/api"
  : (import.meta.env.VITE_API_BASE_URL || "/api");

const api = axios.create({
  baseURL,
  timeout: 90000,  // 90s — generous for SSE-adjacent calls
  withCredentials: true,  // MANDATORY: sends httpOnly cookie jneet_token
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// ── Request interceptor ──────────────────────────────────────
// Inside the Play Store app (TWA) every request says so, and the server
// refuses to start a payment from it (ROADMAP §0: no payment UI in the app).
// A request still running after 7 s → ConnectionStatus shows one
// "taking longer than usual" notice (at most once a minute).
const SLOW_MS = 7000;
const clearSlow = (config) => { if (config?._slowTimer) { clearTimeout(config._slowTimer); config._slowTimer = null; } };

api.interceptors.request.use(
  (config) => {
    if (isAppShell()) config.headers["X-App-Shell"] = "twa";
    clearSlow(config);
    config._slowTimer = setTimeout(() => window.dispatchEvent(new Event("jneet:slow")), SLOW_MS);
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor ─────────────────────────────────────
api.interceptors.response.use(
  (response) => { clearSlow(response.config); return response; },

  (error) => {
    clearSlow(error.config);
    // Tag network/timeout errors for consumer components
    if (!error.response) {
      error.isTimeout      = error.code === "ECONNABORTED";
      error.isNetworkError = true;
      return Promise.reject(error);
    }

    shieldError(error); // never let server/library text reach the screen
    const { status } = error.response;

    // 401: session expired or invalid cookie — dispatch event so
    // AuthContext can react without a hard import cycle
    // Credential checks on endpoints where the student is already signed in
    // (confirm-password dialogs) must never be mistaken for "session expired".
    const url = error.config?.url ?? "";
    const isCredentialCheck = /\/user\/(password|account)$/.test(url);

    if (status === 401 && !isCredentialCheck) {
      window.dispatchEvent(new CustomEvent("jneet:unauthorized", {
        detail: { url: error.config?.url ?? "" },
      }));
    }

    return Promise.reject(error);
  }
);

export default api;
