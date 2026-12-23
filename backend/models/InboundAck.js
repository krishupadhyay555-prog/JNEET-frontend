// One auto-reply per sender per day (TTL index removes rows after 24h).
import mongoose from "mongoose";

const inboundAckSchema = new mongoose.Schema(
  {
    _id: { type: String },                       // sender email, lowercase
    at:  { type: Date, default: Date.now, expires: 60 * 60 * 24 },
  },
  { versionKey: false }
);

export default mongoose.models.InboundAck || mongoose.model("InboundAck", inboundAckSchema);
