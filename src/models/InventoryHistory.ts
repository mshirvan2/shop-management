import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const InventoryHistorySchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    type: { type: String, enum: ["in", "out", "adjustment"], required: true },
    quantity: { type: Number, required: true },
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    referenceType: { type: String, enum: ["purchase", "sale", "adjustment", "opening"], required: true },
    referenceId: { type: Schema.Types.ObjectId, default: null },
    note: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

InventoryHistorySchema.index({ shopId: 1, productId: 1, createdAt: -1 });

export type InventoryHistoryDoc = InferSchemaType<typeof InventoryHistorySchema> & {
  _id: mongoose.Types.ObjectId;
};

export const InventoryHistory: Model<InventoryHistoryDoc> =
  (mongoose.models.InventoryHistory as Model<InventoryHistoryDoc>) ||
  mongoose.model<InventoryHistoryDoc>("InventoryHistory", InventoryHistorySchema);
