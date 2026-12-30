import { Schema } from "mongoose";

// Embed each event with its target so the edit and its history commit together.
export const officeEvents = {
  type: [
    new Schema(
      {
        actor: { type: String, required: true },
        action: {
          type: String,
          enum: ["grant", "revoke", "cancel", "assign","note"],
          required: true,
        },
        reason: { type: String, required: true, maxlength: 500 },
        stage: String,
        from: String,
        to: String,
        at: { type: Date, default: Date.now },
      },
      { _id: false },
    ),
  ],
  select: false,
  default: undefined,
};
