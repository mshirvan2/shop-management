import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const PurchaseSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    supplierId: { type: Schema.Types.ObjectId, ref: "Supplier", required: true },
    invoiceNo: { type: String, required: true },
    purchaseDate: { type: Date, required: true, default: Date.now },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    extraCharges: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

PurchaseSchema.index({ shopId: 1, purchaseDate: -1 });
PurchaseSchema.index({ shopId: 1, supplierId: 1 });
PurchaseSchema.index({ shopId: 1, invoiceNo: 1 }, { unique: true });

PurchaseSchema.virtual("supplier", {
  ref: "Supplier",
  localField: "supplierId",
  foreignField: "_id",
  justOne: true,
});

PurchaseSchema.set("toObject", { virtuals: true });
PurchaseSchema.set("toJSON", { virtuals: true });

export type PurchaseDoc = InferSchemaType<typeof PurchaseSchema> & { _id: mongoose.Types.ObjectId };

export const Purchase: Model<PurchaseDoc> =
  (mongoose.models.Purchase as Model<PurchaseDoc>) ||
  mongoose.model<PurchaseDoc>("Purchase", PurchaseSchema);
