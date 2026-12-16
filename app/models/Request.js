import mongoose, { Schema } from "mongoose";

const requestSchema = new Schema(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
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
  },
  { timestamps: true },
);

requestSchema.index({ owner: 1, createdAt: -1 });

if (
  mongoose.models.Request &&
  !mongoose.models.Request.schema.path("owner")
) {
  mongoose.deleteModel("Request");
}

const Request =
  mongoose.models.Request || mongoose.model("Request", requestSchema);

export default Request;
