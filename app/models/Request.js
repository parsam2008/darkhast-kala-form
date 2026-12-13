import mongoose, { Schema } from "mongoose";

const requestSchema = new Schema({
  requestUnit: { type: String, required: true, trim: true },
  requestDate: { type: Date, required: true },
  commodityDescription: { type: String, required: true, trim: true },
  quantity: { type: Number, required: true, min: 1 },
  priceRange: { type: String, required: true, trim: true },
  commodityUsage: { type: String, required: true, trim: true },
  additionalDetails: { type: String, trim: true },
  confirmations: {
    requester: { type: String, required: true, trim: true },
    verifier: { type: String, required: true, trim: true },
    approver: { type: String, required: true, trim: true },
    deliverer: { type: String, required: true, trim: true },
    recipient: { type: String, required: true, trim: true },
  },
});

const Request =
  mongoose.models.Request || mongoose.model("Request", requestSchema);

export default Request;
