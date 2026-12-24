import mongoose, { Schema } from "mongoose";

const temporaryImageSchema = new Schema(
  {
    token: { type: String, required: true, unique: true },
    contentType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    },
    data: { type: Buffer, required: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
  },
  { timestamps: true },
);

const TemporaryImage =
  mongoose.models.TemporaryImage ||
  mongoose.model("TemporaryImage", temporaryImageSchema);

export default TemporaryImage;
