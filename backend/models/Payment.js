// ============================================================
//  JNEET+ AI — models/Payment.js
//  One document per Razorpay order. The order is created on OUR
//  server with the price from config/plans.js; the browser never
//  decides the amount.
//    status:    created → paid | failed
//    claimedAt: short lock while the plan is being added to the
//               account (so the checkout callback and the webhook
//               can arrive at the same moment and the days are still
//               added exactly once)
//    appliedAt: set once the days were added — the idempotency mark
//    events:    append-only audit trail (who/what changed the record)
//    flag:      needs a human look (possible duplicate purchase, refund,
//               amount mismatch) — the founder also gets an alert email
//  Records are kept when an account is deleted (tax/payment law).
// ============================================================

import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    userId:    { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    payer:     { type: String, enum: ["student", "parent"], required: true },
    planId:    { type: String, required: true },
    tier:      { type: String, enum: ["pro", "elite"], required: true },
    days:      { type: Number, required: true },
    exam:      { type: String, enum: ["JEE", "NEET", null], default: null },   // exam the plan is for
    pass:      { type: Boolean, default: false },                            // exam pass (fixed end date)
    passEndsAt:{ type: Date, default: null },
    amount:    { type: Number, required: true },      // paise
    currency:  { type: String, default: "INR" },

    orderId:   { type: String, required: true, unique: true },
    paymentId: { type: String, default: null },
    status:    { type: String, enum: ["created", "paid", "failed", "refunded"], default: "created" },
    method:    { type: String, default: null },        // upi / card / netbanking …
    payerEmail:{ type: String, default: null },        // from Razorpay, for the receipt
    source:    { type: String, enum: ["checkout", "webhook", "reconcile", null], default: null },
    supersededAt: { type: Date, default: null },       // student opened a different plan afterwards
    mode:      { type: String, enum: ["live", "test", null], default: null }, // Razorpay key mode when the order was made
    refundIds: { type: [String], default: undefined },   // each Razorpay refund counted once
    refundedAmount: { type: Number, default: 0 },         // paise refunded so far (partial refunds keep the plan)
    flag:      { type: String, enum: ["possible_duplicate", "superseded_paid", "refund", "mismatch", "dispute", "early_seat_over", null], default: null },
    seatHeld:  { type: Boolean, default: false },      // holds one early-bird seat (SeatCounter)
    // Creator (affiliate) code — Exam Passes only. Discount decided on the
    // server when the order is created; commission = % of what was paid.
    listAmount:    { type: Number, default: null },    // price before the creator discount (paise)
    discount:      { type: Number, default: 0 },       // paise
    affiliateId:   { type: mongoose.Schema.Types.ObjectId, ref: "Affiliate", default: null },
    affiliateCode: { type: String, default: null },
    commission: {
      type: new mongoose.Schema({
        percent:   Number,
        amount:    Number,                             // paise
        status:    { type: String, enum: ["pending", "paid", "cancelled"] },
        payableAt: Date,                               // after the refund window
        paidAt:    Date,
        cancelledAt: Date,
        cancelReason: String,
        paidAfterCancel: Boolean,                      // refund came after the founder paid it out
      }, { _id: false }),
      default: null,
    },
    events: {
      type: [{ _id: false, at: Date, type: { type: String }, source: String, note: String }],
      default: [],
    },

    claimedAt: { type: Date, default: null },
    reconciledAt: { type: Date, default: null },     // last time the 5-minute sweep asked Razorpay about it
    appliedAt: { type: Date, default: null },
    paidAt:    { type: Date, default: null },
    planBefore:   { type: String, default: null },
    planAfter:    { type: String, default: null },
    periodEnd:    { type: Date, default: null },
    endBefore:    { type: Date, default: null },       // plan end just before this payment (for exact refunds)
    passUntilBefore: { type: Date, default: null },
    receiptSent:  { type: Boolean, default: false },
  },
  { timestamps: true, versionKey: false }
);

paymentSchema.index({ paymentId: 1 }, { unique: true, partialFilterExpression: { paymentId: { $type: "string" } } });
paymentSchema.index({ userId: 1, createdAt: -1 });
paymentSchema.index({ affiliateId: 1, createdAt: -1 }, { partialFilterExpression: { affiliateId: { $type: "objectId" } } });
paymentSchema.index({ status: 1, appliedAt: 1, createdAt: 1 }); // reconciliation sweep
paymentSchema.index({ seatHeld: 1, appliedAt: 1, createdAt: 1 }, { partialFilterExpression: { seatHeld: true } });

export default mongoose.model("Payment", paymentSchema);
