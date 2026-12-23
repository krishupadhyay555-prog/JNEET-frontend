// Help & FAQ answers (shown on /help). Keep in sync with the real app and policies.
import { BUSINESS } from "./content.js";

const S = BUSINESS.supportEmail;
const P = BUSINESS.grievanceOfficer.email;

export const HELP_SECTIONS = [
  ["Payments & plans", [
    ["I paid, but my plan still shows Free.", `Most payments activate within a minute — refresh the Plans page. If it still shows Free after 15 minutes, email ${S} with the payment ID from your Razorpay receipt (it starts with "pay_"). If a payment went through and the plan didn't start because of a fault on our side, we fix it or refund that amount in full.`],
    ["I was charged twice or charged the wrong amount.", `Email ${S} with both payment IDs. Double or wrong charges are our error, and we refund the extra amount in full.`],
    ["Can I get a refund?", "Paid plans are prepaid and non-refundable once bought, so please try the free plan first. The only exceptions are our own errors (double charge, wrong amount, or a plan that never activated). See the Refund Policy for details."],
    ["Will my plan renew automatically?", "No. Every plan is a prepaid pass. No card or UPI mandate is saved and nothing renews on its own."],
    ["What's the difference between Pro, Elite and an Exam Pass?", "Pro gives more AI doubts, the Mistake Notebook with spaced revision and step-by-step AI answers. Elite adds deep test analysis, AI voice answers and \"deep solve\" for the toughest numericals. An Exam Pass is everything in Pro plus deep test analysis, valid till your exam — pay once, no monthly renewal. Current prices are on the Plans page."],
    ["Can I extend my plan?", "Yes. \"Extend your plan\" appears in the last 7 days before your plan ends. Before that, your plan is already active, so there is nothing to buy."],
    ["What is a creator code?", "A code from a teacher or creator you follow. It gives ₹50 off an Exam Pass. Invite codes from friends are different — they give free Pro days after sign-up."],
  ]],
  ["Account & login", [
    ["I didn't get the OTP / code.", "Check your Spam and Promotions folders, and make sure the email address is spelled correctly. You can ask for a new code after 60 seconds. Codes expire after a few minutes, so always use the newest one."],
    ["I forgot my password.", "Tap \"Forgot password\" on the login page. We'll email you a code to set a new one."],
    ["I'm under 18. Can I use JNEET+ AI?", "Yes. We ask a parent or guardian to approve your account by email, and payments are made by a parent through a secure payment link."],
    ["How do I delete my account?", `Open Settings → Danger Zone → Delete My Account and confirm with your password. Your account is switched off at once and permanently erased after 30 days — email ${S} within 30 days if it was a mistake. Want a copy of your data first? Email ${P}.`],
    ["Will JNEET+ AI ever ask for my password or OTP?", "Never. Don't share your password or one-time codes with anyone, even someone who says they're from our team."],
  ]],
  ["Tests, mocks & AI", [
    ["When is the All-India Mock?", "Every Sunday. It opens at 8:00 AM and closes at 11:59 PM IST. After it closes, the paper becomes a free practice paper."],
    ["Is the free mock the same for everyone?", "No. Each attempt picks a fresh mix of official past-year questions and tough practice questions, and avoids questions from your recent attempts."],
    ["How many AI doubts can I ask?", "The free plan includes a few AI doubts every day; Pro and Elite include more. The exact daily numbers are on the Plans page."],
    ["I think a question or answer is wrong.", "Tap the small \"Report\" link under the question (in your result review or Revision), or write to us from the Contact page with the question text. We check every report."],
  ]],
  ["Privacy & complaints", [
    ["How do I get a copy of my data or make a privacy request?", `Email ${P} from your registered email address. Our Grievance Officer acknowledges requests promptly and aims to resolve them within one month.`],
    ["How do I make a complaint?", `Email ${P} or use the Grievance Officer option on the Contact page.`],
  ]],
];
