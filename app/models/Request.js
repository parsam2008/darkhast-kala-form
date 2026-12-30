import { officeEvents } from "./officeEvents.js";
import mongoose, { Schema } from "mongoose";

const WORKFLOW_STAGE_ENUM = [
  "verifier",
  "approver",
  "deliverer",
  "recipient",
  "done",
  "rejected",
];

const workflowHistorySchema = new Schema(
  {
    stage: {
      type: String,
      enum: WORKFLOW_STAGE_ENUM.slice(0, 4),
      required: true,
    },
    actor: { type: String, required: true, trim: true, lowercase: true },
    decision: {
      type: String,
      enum: ["approved", "rejected"],
      required: true,
    },
    reason: { type: String, trim: true, default: "" },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
);

const withdrawalFields = {
  kind: { type: String, enum: ["cancel", "delete"], required: true },
  reason: { type: String, trim: true, required: true, maxlength: 1000 },
  stage: {
    type: String,
    enum: WORKFLOW_STAGE_ENUM.slice(0, 4),
    required: true,
  },
  reviewer: { type: String, default: null },
  at: { type: Date, required: true },
};

const requestSchema = new Schema(
  {
    officeEvents,
    deletedAt: Date,
    withdrawal: { type: new Schema(withdrawalFields), default: null },
    withdrawalHistory: {
      type: [
        new Schema({
          ...withdrawalFields,
          actor: String,
          approved: Boolean,
          decidedAt: Date,
        }),
      ],
      default: undefined,
    },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    requestUnit: { type: String, required: true, trim: true },
    requestDate: { type: Date, required: true },
    commodityDescription: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    priceRange: { type: String, required: true, trim: true },
    priceCurrency: {
      type: String,
      enum: ["USD", "EUR", "IRR", "IRT"],
      required: true,
      default: "IRT",
    },
    commodityUsage: { type: String, required: true, trim: true },
    productLink: { type: String, trim: true, default: "" },
    emallsProductLink: { type: String, trim: true, default: "" },
    additionalDetails: { type: String, trim: true },
    status: {
      type: String,
      enum: ["active", "cancelled", "completed", "rejected"],
      default: "active",
      required: true,
    },
    cancelledAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    confirmations: {
      requester: { type: String, required: true, trim: true, lowercase: true },
      verifier: { type: String, required: true, trim: true, lowercase: true },
      approver: { type: String, required: true, trim: true, lowercase: true },
      deliverer: { type: String, required: true, trim: true, lowercase: true },
      recipient: { type: String, required: true, trim: true, lowercase: true },
    },
    workflow: {
      stage: {
        type: String,
        enum: WORKFLOW_STAGE_ENUM,
        default: "verifier",
      },
      history: { type: [workflowHistorySchema], default: [] },
    },
  },
  { timestamps: true },
);

requestSchema.index({ owner: 1, createdAt: -1 });
requestSchema.index({ status: 1, "workflow.stage": 1 });

if (
  mongoose.models.Request &&
  (!mongoose.models.Request.schema.path("withdrawal") ||
    !mongoose.models.Request.schema.path("productLink") ||
    !mongoose.models.Request.schema.path("emallsProductLink") ||
    !mongoose.models.Request.schema.path("priceCurrency") ||
    !mongoose.models.Request.schema.path("status") ||
    !mongoose.models.Request.schema.path("workflow"))
) {
  mongoose.deleteModel("Request");
}

const Request =
  mongoose.models.Request || mongoose.model("Request", requestSchema);

export default Request;
