// ============================================================
//  JNEET+ AI — services/emailService.js  (v4 — reliable delivery)
//  CHANGED vs v3:
//    - 10s timeout + 1 retry on network errors / 5xx / 429 (Brevo
//      occasionally hiccups; a single retry removes most "OTP never
//      came" reports).
//    - sendEmail() now RETURNS { messageId } and throws a typed
//      EmailDeliveryError (with .status) so callers can show an
//      honest message instead of pretending the mail was sent.
//    - HTML-escapes every dynamic value (the student's name used to
//      be injected into the HTML raw).
//    - One shared, mobile-friendly template for every mail.
//    - New mails: login code, parent-consent request, parent-consent
//      confirmation (with a withdraw link).
//  Brevo HTTPS API is still used (Render blocks SMTP ports).
// ============================================================

import { env } from "../config/env.js";

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_ATTEMPTS = 2;

export class EmailDeliveryError extends Error {
  constructor(message, { status = null, retryable = false } = {}) {
    super(message);
    this.name = "EmailDeliveryError";
    this.status = status;
    this.retryable = retryable;
  }
}

export function isEmailConfigured() {
  return Boolean(env.BREVO_API_KEY && env.EMAIL_FROM);
}

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function firstName(name) {
  return (String(name ?? "").trim().split(/\s+/)[0] || "Student").slice(0, 30);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function sendEmail({ to, subject, html, text, from = null, headers = null }) {
  if (!isEmailConfigured()) {
    throw new EmailDeliveryError(
      "Email service is not configured (missing BREVO_API_KEY or EMAIL_FROM).",
      { retryable: false }
    );
  }

  let lastError;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(BREVO_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "api-key": env.BREVO_API_KEY,
        },
        body: JSON.stringify({
          sender: from ?? { name: env.EMAIL_FROM_NAME, email: env.EMAIL_FROM },
          ...(headers ? { headers } : {}),
          replyTo: from ? { email: from.email, name: from.name } : { email: env.SUPPORT_EMAIL, name: "JNEET+ AI Support" },
          to: [{ email: to }],
          subject,
          htmlContent: html,
          textContent: text,
        }),
        signal: controller.signal,
      });

      if (response.ok) {
        const body = await response.json().catch(() => ({}));
        return { messageId: body?.messageId ?? null };
      }

      const retryable = response.status === 429 || response.status >= 500;
      const errBody = await response.text().catch(() => "");
      // Never log the api-key; Brevo's error body is safe to log.
      lastError = new EmailDeliveryError(
        `Brevo API error (${response.status}): ${errBody.slice(0, 300)}`,
        { status: response.status, retryable }
      );
      if (!retryable) throw lastError;
    } catch (err) {
      if (err instanceof EmailDeliveryError && !err.retryable) throw err;
      lastError =
        err instanceof EmailDeliveryError
          ? err
          : new EmailDeliveryError(
              err?.name === "AbortError" ? "Brevo request timed out." : `Network error: ${err?.message}`,
              { retryable: true }
            );
    } finally {
      clearTimeout(timer);
    }

    if (attempt < MAX_ATTEMPTS) await sleep(400 * attempt);
  }

  throw lastError;
}

// ── Shared template ─────────────────────────────────────────────
function layout({ preheader, heading, bodyHtml, footerHtml = "" }) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;background:#f6f4fb;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f4fb;padding:24px 12px;">
<tr><td align="center">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;border:1px solid #ece6f5;font-family:'DM Sans',Arial,Helvetica,sans-serif;color:#1f1b2d;">
    <tr><td style="padding:28px 28px 8px;">
      <table role="presentation" cellpadding="0" cellspacing="0"><tr>
        <td style="padding-right:10px;vertical-align:middle;"><img src="${env.APP_URL}/icon-192.png" width="36" height="36" alt="JN" style="display:block;border-radius:9px;border:0;"></td>
        <td style="vertical-align:middle;font-size:18px;font-weight:700;color:#5b6ee1;">JNEET+ AI</td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:8px 28px 4px;font-size:20px;font-weight:700;">${escapeHtml(heading)}</td></tr>
    <tr><td style="padding:8px 28px 24px;font-size:15px;line-height:1.55;">${bodyHtml}</td></tr>
    <tr><td style="padding:0 28px 28px;font-size:12px;line-height:1.5;color:#7a7590;">${footerHtml}<br>— Team JNEET+ AI</td></tr>
  </table>
</td></tr></table></body></html>`;
}

function codeBlock(code) {
  return `<div style="background:#f1efff;border-radius:12px;padding:18px;text-align:center;margin:18px 0;">
    <span style="font-size:32px;font-weight:700;letter-spacing:8px;color:#4b3fd1;font-family:'Courier New',monospace;">${escapeHtml(code)}</span>
  </div>`;
}

function button(href, label) {
  return `<p style="margin:22px 0;"><a href="${escapeHtml(href)}" style="background:#4b3fd1;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600;display:inline-block;">${escapeHtml(label)}</a></p>
  <p style="font-size:12px;color:#7a7590;word-break:break-all;">Or paste this link into your browser:<br>${escapeHtml(href)}</p>`;
}

// ── OTP mails ───────────────────────────────────────────────────
export async function sendVerificationOtp(toEmail, otp, studentName) {
  const name = firstName(studentName);
  const html = layout({
    preheader: `Your JNEET+ AI verification code is ${otp}`,
    heading: "Verify your email",
    bodyHtml: `<p>Hi ${escapeHtml(name)}, welcome to JNEET+ AI! Enter this code to activate your account:</p>${codeBlock(otp)}
      <p>This code is valid for <strong>10 minutes</strong>.</p>`,
    footerHtml: "If you didn't create an account, you can safely ignore this email.",
  });
  const text = `Hi ${name},\n\nYour JNEET+ AI verification code is: ${otp}\n\nIt is valid for 10 minutes. If you didn't create an account, ignore this email.\n\n— Team JNEET+ AI`;
  return sendEmail({ to: toEmail, subject: `${otp} is your JNEET+ AI verification code`, html, text });
}

export async function sendPasswordResetOtp(toEmail, otp, studentName) {
  const name = firstName(studentName);
  const html = layout({
    preheader: `Your JNEET+ AI password reset code is ${otp}`,
    heading: "Reset your password",
    bodyHtml: `<p>Hi ${escapeHtml(name)}, use this code to reset your password:</p>${codeBlock(otp)}
      <p>This code is valid for <strong>10 minutes</strong>.</p>`,
    footerHtml: "If you didn't request this, ignore this email — your password will not change.",
  });
  const text = `Hi ${name},\n\nYour JNEET+ AI password reset code is: ${otp}\n\nIt is valid for 10 minutes. If you didn't request this, ignore this email.\n\n— Team JNEET+ AI`;
  return sendEmail({ to: toEmail, subject: `${otp} is your JNEET+ AI password reset code`, html, text });
}

export async function sendLoginOtp(toEmail, otp, studentName) {
  const name = firstName(studentName);
  const html = layout({
    preheader: `Your JNEET+ AI login code is ${otp}`,
    heading: "Your login code",
    bodyHtml: `<p>Hi ${escapeHtml(name)}, use this code to log in to JNEET+ AI:</p>${codeBlock(otp)}
      <p>This code is valid for <strong>10 minutes</strong>. Never share it with anyone.</p>`,
    footerHtml: "If you didn't try to log in, you can ignore this email — but consider changing your password.",
  });
  const text = `Hi ${name},\n\nYour JNEET+ AI login code is: ${otp}\n\nIt is valid for 10 minutes. Never share it. If this wasn't you, ignore this email.\n\n— Team JNEET+ AI`;
  return sendEmail({ to: toEmail, subject: `${otp} is your JNEET+ AI login code`, html, text });
}

export async function sendAdminAccessOtp(toEmail, otp) {
  const html = layout({
    preheader: `Admin access code ${otp}`,
    heading: "Admin access code",
    bodyHtml: `<p>Use this code with your admin password to open admin preview access:</p>${codeBlock(otp)}
      <p>This code is valid for <strong>10 minutes</strong>. Never share it with anyone.</p>`,
    footerHtml: "If this wasn't you, change your account password and your admin password now.",
  });
  const text = `Admin access code: ${otp}\n\nValid for 10 minutes. Never share it. If this wasn't you, change your passwords now.\n\n— JNEET+ AI`;
  return sendEmail({ to: toEmail, subject: `${otp} is your JNEET+ AI admin access code`, html, text });
}

// ── Parental consent mails ──────────────────────────────────────
export async function sendParentConsentRequest(parentEmail, { studentName, approveUrl }) {
  const student = firstName(studentName);
  const html = layout({
    preheader: `${student} wants to use JNEET+ AI — your approval is needed`,
    heading: "Parent / guardian approval needed",
    bodyHtml: `<p><strong>${escapeHtml(student)}</strong> signed up for <strong>JNEET+ AI</strong>, a NEET/JEE preparation app with practice tests, revision and an AI study mentor.</p>
      <p>Because ${escapeHtml(student)} is under 18, we need a parent or guardian to review and approve how the account works before the AI mentor can be used. Mock tests, revision and notes work without approval.</p>
      ${button(approveUrl, "Review and approve")}
      <p>The link is valid for <strong>7 days</strong>. You can withdraw approval at any time.</p>`,
    footerHtml: "If you don't know this student, ignore this email — no approval is recorded unless you open the link and confirm.",
  });
  const text = `${student} signed up for JNEET+ AI (NEET/JEE preparation app). Because they are under 18, a parent or guardian must approve before the AI mentor can be used.\n\nReview and approve: ${approveUrl}\n\nThe link is valid for 7 days. If you don't know this student, ignore this email.\n\n— Team JNEET+ AI`;
  return sendEmail({ to: parentEmail, subject: `Approval needed: ${student} signed up for JNEET+ AI`, html, text });
}

// Chat locked after repeated rule breaks (under-18 only). One email per
// lock; the student can ask for it again at most once every 24 hours.
// It says WHAT kind of rule was broken in general terms — never the
// student's messages.
export async function sendParentSafetyLock(parentEmail, { studentName, approveUrl }) {
  const student = firstName(studentName);
  const html = layout({
    preheader: `${student}'s AI study chat on JNEET+ AI has been locked`,
    heading: "AI study chat locked",
    bodyHtml: `<p>We are writing because you approved <strong>${escapeHtml(student)}</strong>'s use of the AI study mentor on <strong>JNEET+ AI</strong>.</p>
      <p>The AI chat on this account has been <strong>locked</strong> after repeated breaks of our chat rules (18+ content or abusive language are not allowed), even after two warnings and two pauses. We never share the messages themselves.</p>
      <p>Mock tests, revision and notes still work. If you are comfortable for the AI chat to be used again, you can unlock it here:</p>
      ${button(approveUrl, "Review and unlock")}
      <p>The link is valid for <strong>7 days</strong>. If you do nothing, the chat stays locked.</p>`,
    footerHtml: "If you don't recognise this student, ignore this email. If something looks wrong, reply to this email.",
  });
  const text = `You approved ${student}'s use of the AI study mentor on JNEET+ AI.\n\nThe AI chat on this account has been locked after repeated breaks of our chat rules (18+ content or abusive language), even after two warnings and two pauses. We never share the messages themselves.\n\nMock tests, revision and notes still work. To unlock the AI chat: ${approveUrl}\n\nThe link is valid for 7 days. If you do nothing, the chat stays locked.\n\n— Team JNEET+ AI`;
  return sendEmail({ to: parentEmail, subject: `${student}'s AI study chat on JNEET+ AI is locked`, html, text });
}

export async function sendParentConsentConfirmation(parentEmail, { studentName, revokeUrl }) {
  const student = firstName(studentName);
  const html = layout({
    preheader: "Approval recorded",
    heading: "Approval recorded",
    bodyHtml: `<p>Thank you. You approved ${escapeHtml(student)}'s use of JNEET+ AI, including the AI study mentor.</p>
      <p>You can withdraw this approval at any time using the link below. Withdrawing turns the AI mentor off for the account.</p>
      ${button(revokeUrl, "Withdraw approval")}`,
    footerHtml: "Keep this email — the link above is your way to withdraw approval later.",
  });
  const text = `You approved ${student}'s use of JNEET+ AI, including the AI study mentor.\n\nTo withdraw approval at any time: ${revokeUrl}\n\n— Team JNEET+ AI`;
  return sendEmail({ to: parentEmail, subject: "Approval recorded — JNEET+ AI", html, text });
}

// ── Payment receipt (B4) ────────────────────────────────────────
// Founder alert for anything in payments that needs a human look.
// No-op (ok: false) when ADMIN_ALERT_EMAIL is not set.
export async function sendAdminAlert(subject, lines, { area = "payments" } = {}) {
  if (!env.ADMIN_ALERT_EMAIL) return { ok: false, skipped: true };
  const body = (Array.isArray(lines) ? lines : [String(lines)]).map((l) => String(l));
  const html = layout({
    preheader: subject,
    heading: subject,
    bodyHtml: body.map((l) => `<p style="margin:6px 0;">${escapeHtml(l)}</p>`).join(""),
    footerHtml: `Automatic alert from the JNEET+ AI ${area === "payments" ? "payment system" : area === "ai" ? "AI cost guard" : "question bank"}.`,
  });
  return sendEmail({ to: env.ADMIN_ALERT_EMAIL, subject: `[JNEET+ ${area}] ${subject}`, html, text: body.join("\n") });
}

export async function sendPaymentReceipt(toEmail, { studentName, planName, amount, paymentId, orderId, paidAt, validTill }) {
  const name = firstName(studentName);
  const rupees = `₹${(Number(amount) / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "—");
  const row = (k, v) => `<tr><td style="padding:6px 0;color:#7a7590;">${escapeHtml(k)}</td><td style="padding:6px 0;text-align:right;font-weight:600;">${escapeHtml(v)}</td></tr>`;
  const html = layout({
    preheader: `${planName} is active till ${fmt(validTill)}`,
    heading: "Payment received — plan active",
    bodyHtml: `<p>Thank you! ${escapeHtml(name)}'s <strong>${escapeHtml(planName)}</strong> plan is now active.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:14px 0;border-top:1px solid #ece6f5;border-bottom:1px solid #ece6f5;font-size:14px;">
        ${row("Plan", planName)}
        ${row("Amount paid", `${rupees} (incl. taxes)`)}
        ${row("Paid on", fmt(paidAt))}
        ${row("Valid till", fmt(validTill))}
        ${row("Payment ID", paymentId || "—")}
        ${row("Order ID", orderId)}
      </table>
      <p>This is a prepaid pass: it does not renew automatically. Paid plans are non-refundable, except for our own errors (double charge, wrong amount, plan not activated) — see ${escapeHtml(env.APP_URL)}/refund.</p>`,
    footerHtml: "Keep this email as your payment receipt. Questions? Just reply with your Payment ID.",
  });
  const text = `Payment received — ${name}'s ${planName} plan is active.\n\nAmount: ${rupees} (incl. taxes)\nPaid on: ${fmt(paidAt)}\nValid till: ${fmt(validTill)}\nPayment ID: ${paymentId || "-"}\nOrder ID: ${orderId}\n\nPrepaid pass, no auto-renewal. Non-refundable except for our own errors: ${env.APP_URL}/refund\n\n— Team JNEET+ AI`;
  return sendEmail({ to: toEmail, subject: `Payment received — ${planName} active till ${fmt(validTill)}`, html, text });
}

// ── Contact form acknowledgement ────────────────────────────────
export async function sendSupportAck(toEmail, { name, ref, topic, grievance = false }) {
  const html = layout({
    preheader: `We got your message (${ref}).`,
    heading: "We got your message",
    bodyHtml: `<p>Hi ${escapeHtml(firstName(name))},</p>
      <p>Thanks for writing to JNEET+ AI. Your reference number is <b>${escapeHtml(ref)}</b> (topic: ${escapeHtml(topic)}).</p>
      <p>Quick answers to common questions: <a href="${env.APP_URL}/help" style="color:#0F766E;font-weight:600;">Help &amp; FAQ</a>.</p>
      <p>${grievance ? "Your complaint has been sent to our Grievance Officer. We acknowledge complaints promptly and aim to resolve them within one month." : "We reply within 2 working days, from our support address."}</p>
      <p style="font-size:13px;color:#7a7590;">Please keep the reference number in your reply. Never share your password or one-time codes with anyone — we will never ask for them.</p>`,
    footerHtml: "You are receiving this because this address was entered on our Contact page.",
  });
  return sendEmail({ to: toEmail, subject: `We got your message — ${ref}`, html,
    text: `Hi ${firstName(name)}, thanks for writing to JNEET+ AI. Your reference number is ${ref} (${topic}). We reply within 2 working days.` });
}

/** Auto-reply to a student who emailed support@ / privacy@ directly (via ImprovMX webhook). */
export async function sendInboundAutoReply(toEmail, { name, alias, subject, messageId }) {
  const privacy = alias === "privacy";
  const address = `${privacy ? "privacy" : "support"}@jneetai.com`;
  const html = layout({
    preheader: "We've received your message.",
    heading: "We've received your message",
    bodyHtml: `<p>Hi ${escapeHtml(name ? firstName(name) : "there")},</p>
      <p>Thanks for writing to JNEET+ AI. ${privacy
        ? "Your privacy request has reached our Grievance Officer. We acknowledge complaints promptly and aim to resolve them within one month."
        : "Our team will reply within 2 working days (Mon–Sat). Payment issues are handled first."}</p>
      <p>Most questions (payments, OTP, refunds, account) are answered in our <a href="${env.APP_URL}/help" style="color:#0F766E;font-weight:600;">Help &amp; FAQ</a> — it may solve yours right away.</p>
      <p>Meanwhile: take a <a href="${env.APP_URL}/?utm_source=email&utm_campaign=support_ack" style="color:#0F766E;">free full mock</a> or join our <a href="https://t.me/jneetai" style="color:#0F766E;">daily quiz channel</a>.</p>
      <p style="font-size:13px;color:#7a7590;">We will never ask for your password or one-time codes.</p>`,
    footerHtml: `You are receiving this because you emailed ${address}. This automatic note is sent once a day — every message you send still reaches our team, and a person will reply.`,
  });
  const re = subject ? (/^re:/i.test(subject) ? subject : `Re: ${subject}`) : "We've received your message";
  return sendEmail({
    to: toEmail,
    from: { name: privacy ? "JNEET+ AI Privacy" : "JNEET+ AI Support", email: address },
    subject: re.slice(0, 160),
    html,
    text: `Hi ${name ? firstName(name) : "there"}, thanks for writing to JNEET+ AI. ${privacy ? "Your privacy request has reached our Grievance Officer." : "We reply within 2 working days (Mon–Sat)."} Help & FAQ: ${env.APP_URL}/help . This automatic note is sent once a day — every message you send still reaches our team. We will never ask for your password or one-time codes.`,
    headers: {
      "Auto-Submitted": "auto-replied",
      "X-Auto-Response-Suppress": "All",
      ...(messageId ? { "In-Reply-To": messageId, References: messageId } : {}),
    },
  });
}
