import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ExpenseSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true, index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: "Miscellaneous" },
    amount: { type: Number, required: true, min: 0 },
    expenseDate: { type: Date, required: true, default: Date.now },
    paymentMethod: { type: String, default: "cash" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

ExpenseSchema.index({ shopId: 1, expenseDate: -1 });
ExpenseSchema.index({ shopId: 1, category: 1 });

export type ExpenseDoc = InferSchemaType<typeof ExpenseSchema> & { _id: mongoose.Types.ObjectId };

export const Expense: Model<ExpenseDoc> =
  (mongoose.models.Expense as Model<ExpenseDoc>) ||
  mongoose.model<ExpenseDoc>("Expense", ExpenseSchema);
