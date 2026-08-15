import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ProductSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    supplierId: { type: Schema.Types.ObjectId, ref: "Supplier", default: null },
    name: { type: String, required: true, trim: true },
    sku: { type: String, default: "" },
    barcode: { type: String, default: "" },
    purchasePrice: { type: Number, default: 0, min: 0 },
    sellingPrice: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0 },
    minimumStock: { type: Number, default: 0 },
    unit: { type: String, default: "pcs" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

ProductSchema.index({ shopId: 1, name: 1 });
ProductSchema.index({ shopId: 1, sku: 1 });
ProductSchema.index({ shopId: 1, barcode: 1 });
ProductSchema.index({ shopId: 1, categoryId: 1 });
ProductSchema.index({ shopId: 1, stock: 1 });

ProductSchema.virtual("category", {
  ref: "Category",
  localField: "categoryId",
  foreignField: "_id",
  justOne: true,
});

ProductSchema.virtual("supplier", {
  ref: "Supplier",
  localField: "supplierId",
  foreignField: "_id",
  justOne: true,
});

ProductSchema.set("toObject", { virtuals: true });
ProductSchema.set("toJSON", { virtuals: true });

export type ProductDoc = InferSchemaType<typeof ProductSchema> & { _id: mongoose.Types.ObjectId };

export const Product: Model<ProductDoc> =
  (mongoose.models.Product as Model<ProductDoc>) ||
  mongoose.model<ProductDoc>("Product", ProductSchema);
