import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SaleItemSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    saleId: { type: Schema.Types.ObjectId, ref: "Sale", required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    qty: { type: Number, required: true },
    purchasePrice: { type: Number, required: true },
    sellingPrice: { type: Number, required: true },
    profit: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: true }
);

SaleItemSchema.index({ shopId: 1, productId: 1 });

SaleItemSchema.virtual("product", {
  ref: "Product",
  localField: "productId",
  foreignField: "_id",
  justOne: true,
});

SaleItemSchema.set("toObject", { virtuals: true });
SaleItemSchema.set("toJSON", { virtuals: true });

export type SaleItemDoc = InferSchemaType<typeof SaleItemSchema> & { _id: mongoose.Types.ObjectId };

export const SaleItem: Model<SaleItemDoc> =
  (mongoose.models.SaleItem as Model<SaleItemDoc>) ||
  mongoose.model<SaleItemDoc>("SaleItem", SaleItemSchema);
