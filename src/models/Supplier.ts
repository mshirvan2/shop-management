import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SupplierSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    name: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    openingBalance: { type: Number, default: 0 },
    currentBalance: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

SupplierSchema.index({ shopId: 1, name: 1 });
SupplierSchema.index({ shopId: 1, createdAt: -1 });

export type SupplierDoc = InferSchemaType<typeof SupplierSchema> & { _id: mongoose.Types.ObjectId };

export const Supplier: Model<SupplierDoc> =
  (mongoose.models.Supplier as Model<SupplierDoc>) ||
  mongoose.model<SupplierDoc>("Supplier", SupplierSchema);
