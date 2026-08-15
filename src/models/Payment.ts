import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const PaymentSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    partyType: { type: String, enum: ["customer", "supplier"], required: true },
    partyId: { type: Schema.Types.ObjectId, required: true },
    type: { type: String, enum: ["in", "out"], required: true },
    amount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, default: "cash" },
    paymentDate: { type: Date, required: true, default: Date.now },
    reference: { type: String, default: "" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

PaymentSchema.index({ shopId: 1, paymentDate: -1 });
PaymentSchema.index({ shopId: 1, partyType: 1, partyId: 1 });

export type PaymentDoc = InferSchemaType<typeof PaymentSchema> & { _id: mongoose.Types.ObjectId };

export const Payment: Model<PaymentDoc> =
  (mongoose.models.Payment as Model<PaymentDoc>) ||
  mongoose.model<PaymentDoc>("Payment", PaymentSchema);
