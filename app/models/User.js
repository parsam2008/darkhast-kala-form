import { officeEvents } from "./officeEvents.js";
import mongoose, { Schema } from "mongoose";

const userSchema = new Schema(
  {
    officeEvents,
    officeAdmin: { type: Boolean, default: false, select: false },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 32,
      match: /^[\p{L}\p{N}][\p{L}\p{N}._-]{2,31}$/u,
    },
    ssoSubject: { type: String, unique: true, sparse: true, select: false },
    email: { type: String, trim: true, lowercase: true },
    displayName: { type: String, trim: true, maxlength: 120 },
    passwordHash: { type: String, select: false },
    passwordSalt: { type: String, select: false },
  },
  { timestamps: true },
);

const registeredUserModel = mongoose.models.User;
const hasCurrentUserSchema =
  registeredUserModel?.schema.path("officeAdmin") &&
  !registeredUserModel.schema.path("passwordHash")?.isRequired &&
  !registeredUserModel.schema.path("passwordSalt")?.isRequired;
const User = hasCurrentUserSchema
  ? registeredUserModel
  : mongoose.model("User", userSchema, undefined, { overwriteModels: true });

export default User;
