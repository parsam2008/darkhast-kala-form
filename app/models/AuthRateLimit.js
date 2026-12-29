import mongoose, { Schema } from "mongoose";

const authRateLimitSchema = new Schema({
  key: { type: String, required: true, unique: true },
  count: { type: Number, required: true, min: 0 },
  windowStartedAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
});

authRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const AuthRateLimit = mongoose.models.AuthRateLimit
  || mongoose.model("AuthRateLimit", authRateLimitSchema);

export default AuthRateLimit;
