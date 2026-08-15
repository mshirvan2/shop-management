import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const PurchaseItemSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    purchaseId: { type: Schema.Types.ObjectId, ref: "Purchase", required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    qty: { type: Number, required: true },
    purchasePrice: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: true }
);

PurchaseItemSchema.index({ shopId: 1, productId: 1 });

PurchaseItemSchema.virtual("product", {
  ref: "Product",
  localField: "productId",
  foreignField: "_id",
  justOne: true,
});

PurchaseItemSchema.set("toObject", { virtuals: true });
PurchaseItemSchema.set("toJSON", { virtuals: true });

export type PurchaseItemDoc = InferSchemaType<typeof PurchaseItemSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const PurchaseItem: Model<PurchaseItemDoc> =
  (mongoose.models.PurchaseItem as Model<PurchaseItemDoc>) ||
  mongoose.model<PurchaseItemDoc>("PurchaseItem", PurchaseItemSchema);
