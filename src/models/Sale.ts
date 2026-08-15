import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SaleSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    customerId: { type: Schema.Types.ObjectId, ref: "Customer", default: null },
    invoiceNo: { type: String, required: true },
    saleDate: { type: Date, required: true, default: Date.now },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    extraCharges: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    profit: { type: Number, default: 0 },
    receivedAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    paymentMethod: { type: String, default: "cash" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

SaleSchema.index({ shopId: 1, saleDate: -1 });
SaleSchema.index({ shopId: 1, customerId: 1 });
SaleSchema.index({ shopId: 1, invoiceNo: 1 }, { unique: true });

SaleSchema.virtual("customer", {
  ref: "Customer",
  localField: "customerId",
  foreignField: "_id",
  justOne: true,
});

SaleSchema.set("toObject", { virtuals: true });
SaleSchema.set("toJSON", { virtuals: true });

export type SaleDoc = InferSchemaType<typeof SaleSchema> & { _id: mongoose.Types.ObjectId };

export const Sale: Model<SaleDoc> =
  (mongoose.models.Sale as Model<SaleDoc>) || mongoose.model<SaleDoc>("Sale", SaleSchema);
