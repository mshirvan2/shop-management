import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const AccountSchema = new Schema(
  {
    shopName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    phone: { type: String, default: "" },
    password: { type: String, required: true, select: false },
    logo: { type: String, default: "" },
    address: { type: String, default: "" },
    currency: { type: String, default: "PKR" },
    timezone: { type: String, default: "Asia/Karachi" },
  },
  { timestamps: true }
);

export type AccountDoc = InferSchemaType<typeof AccountSchema> & { _id: mongoose.Types.ObjectId };

export const Account: Model<AccountDoc> =
  (mongoose.models.Account as Model<AccountDoc>) || mongoose.model<AccountDoc>("Account", AccountSchema);
