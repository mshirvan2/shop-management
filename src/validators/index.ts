import { z } from "zod";
import { PAYMENT_METHODS, PARTY_TYPES, PAYMENT_TYPES } from "@/lib/constants";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
const optionalObjectId = z
  .string()
  .optional()
  .nullable()
  .transform((v) => (v ? v : null))
  .refine((v) => v === null || /^[a-f\d]{24}$/i.test(v), "Invalid id");

export const idSchema = objectId;

export const supplierSchema = z.object({
  name: z.string().min(2, "Name is required"),
  company: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  email: z.union([z.string().email("Invalid email"), z.literal("")]).optional().default(""),
  address: z.string().optional().default(""),
  openingBalance: z.coerce.number().default(0),
  notes: z.string().optional().default(""),
});

export const customerSchema = z.object({
  name: z.string().min(2, "Name is required"),
  phone: z.string().optional().default(""),
  email: z.union([z.string().email("Invalid email"), z.literal("")]).optional().default(""),
  address: z.string().optional().default(""),
  openingBalance: z.coerce.number().default(0),
  notes: z.string().optional().default(""),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Name is required"),
  description: z.string().optional().default(""),
});

export const productSchema = z.object({
  categoryId: optionalObjectId,
  supplierId: optionalObjectId,
  name: z.string().min(2, "Name is required"),
  sku: z.string().optional().default(""),
  barcode: z.string().optional().default(""),
  purchasePrice: z.coerce.number().min(0, "Must be ≥ 0").default(0),
  sellingPrice: z.coerce.number().min(0, "Must be ≥ 0").default(0),
  stock: z.coerce.number().default(0),
  minimumStock: z.coerce.number().min(0).default(0),
  unit: z.string().default("pcs"),
  description: z.string().optional().default(""),
});

const lineItem = z.object({
  productId: objectId,
  qty: z.coerce.number().positive("Qty must be > 0"),
  purchasePrice: z.coerce.number().min(0),
  sellingPrice: z.coerce.number().min(0).optional(),
});

export const purchaseSchema = z.object({
  supplierId: objectId,
  invoiceNo: z.string().optional().default(""),
  purchaseDate: z.coerce.date().default(() => new Date()),
  discount: z.coerce.number().min(0).default(0),
  extraCharges: z.coerce.number().min(0).default(0),
  paidAmount: z.coerce.number().min(0).default(0),
  notes: z.string().optional().default(""),
  items: z.array(lineItem).min(1, "Add at least one product"),
});

export const saleSchema = z.object({
  customerId: optionalObjectId,
  invoiceNo: z.string().optional().default(""),
  saleDate: z.coerce.date().default(() => new Date()),
  discount: z.coerce.number().min(0).default(0),
  extraCharges: z.coerce.number().min(0).default(0),
  receivedAmount: z.coerce.number().min(0).default(0),
  paymentMethod: z.enum(PAYMENT_METHODS).default("cash"),
  notes: z.string().optional().default(""),
  items: z
    .array(
      z.object({
        productId: objectId,
        qty: z.coerce.number().positive("Qty must be > 0"),
        sellingPrice: z.coerce.number().min(0),
      })
    )
    .min(1, "Add at least one product"),
});

export const expenseSchema = z.object({
  title: z.string().min(2, "Title is required"),
  category: z.string().default("Miscellaneous"),
  amount: z.coerce.number().min(0, "Must be ≥ 0"),
  expenseDate: z.coerce.date().default(() => new Date()),
  paymentMethod: z.enum(PAYMENT_METHODS).default("cash"),
  notes: z.string().optional().default(""),
});

export const paymentSchema = z.object({
  partyType: z.enum(PARTY_TYPES),
  partyId: objectId,
  type: z.enum(PAYMENT_TYPES),
  amount: z.coerce.number().min(0.01, "Amount must be > 0"),
  paymentMethod: z.enum(PAYMENT_METHODS).default("cash"),
  paymentDate: z.coerce.date().default(() => new Date()),
  reference: z.string().optional().default(""),
  notes: z.string().optional().default(""),
});

export const stockAdjustmentSchema = z.object({
  productId: objectId,
  newStock: z.coerce.number().min(0),
  note: z.string().optional().default(""),
});

export type SupplierInput = z.infer<typeof supplierSchema>;
export type CustomerInput = z.infer<typeof customerSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type PurchaseInput = z.infer<typeof purchaseSchema>;
export type SaleInput = z.infer<typeof saleSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
export type PaymentInput = z.infer<typeof paymentSchema>;
export type StockAdjustmentInput = z.infer<typeof stockAdjustmentSchema>;
