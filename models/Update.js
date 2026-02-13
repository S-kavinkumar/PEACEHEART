import mongoose from "mongoose";

const HistorySchema = new mongoose.Schema(
  {
    mind: { type: Number, required: true },
    body: { type: Number, required: true },
    mindAnswers: { type: [Number], required: true }, // Store individual answers
    bodyAnswers: { type: [Number], required: true },
    submittedAtISO: { type: String, required: true },
  },
  { _id: false }
);

const UpdateSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true },
    preference: { type: String, enum: ["daily", "weekly"], default: "daily" },
    lastUpdatedISO: { type: String },
    mindScore: { type: Number, default: 0 },
    bodyScore: { type: Number, default: 0 },
    submittedAtISO: { type: String },
    history: { type: [HistorySchema], default: [] },
    trends: {
      mind: { type: Number, default: 0 }, // -1, 0, 1 for decreasing, stable, increasing
      body: { type: Number, default: 0 },
      consistency: { type: Number, default: 0 } // 0-100 score of response consistency
    }
  },
  { timestamps: true }
);

// Index for faster queries
UpdateSchema.index({ userId: 1 });
UpdateSchema.index({ "history.submittedAtISO": 1 });

export default mongoose.models.Update || mongoose.model("Update", UpdateSchema);