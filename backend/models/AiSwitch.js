// ============================================================
//  JNEET+ AI — models/AiSwitch.js
//  One document ("global"): the founder's instant AI on/off switch
//  from /admin. No Render redeploy needed.
// ============================================================
import mongoose from "mongoose";

const aiSwitchSchema = new mongoose.Schema(
  {
    _id:    { type: String, default: "global" },
    paused: { type: Boolean, default: false },
    reason: { type: String, default: "", maxlength: 200 },
    by:     { type: String, default: "" },
  },
  { timestamps: true, versionKey: false },
);

export default mongoose.model("AiSwitch", aiSwitchSchema);
