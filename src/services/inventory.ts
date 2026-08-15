import { Types } from "mongoose";
import { Product, InventoryHistory } from "@/models";

interface StockChange {
  shopId: Types.ObjectId;
  productId: Types.ObjectId;
  type: "in" | "out" | "adjustment";
  quantity: number;
  referenceType: "purchase" | "sale" | "adjustment" | "opening";
  referenceId?: Types.ObjectId | null;
  note?: string;
}

/**
 * Applies a stock delta to a product and records an inventory history entry.
 * `quantity` is always positive; direction is derived from `type`.
 */
export async function applyStockChange(change: StockChange) {
  const product = await Product.findOne({ _id: change.productId, shopId: change.shopId });
  if (!product) throw new Error("Product not found");

  const previousStock = product.stock;
  let newStock = previousStock;

  if (change.type === "in") newStock = previousStock + change.quantity;
  else if (change.type === "out") newStock = previousStock - change.quantity;
  else newStock = change.quantity; // adjustment sets absolute stock

  product.stock = newStock;
  await product.save();

  await InventoryHistory.create({
    shopId: change.shopId,
    productId: change.productId,
    type: change.type,
    quantity: change.type === "adjustment" ? newStock - previousStock : change.quantity,
    previousStock,
    newStock,
    referenceType: change.referenceType,
    referenceId: change.referenceId ?? null,
    note: change.note ?? "",
  });

  return { previousStock, newStock };
}

/** Reverses a stock movement (used when deleting a purchase/sale). */
export async function reverseStock(
  shopId: Types.ObjectId,
  productId: Types.ObjectId,
  qty: number,
  direction: "addBack" | "removeBack",
  referenceType: "purchase" | "sale",
  referenceId: Types.ObjectId
) {
  await applyStockChange({
    shopId,
    productId,
    type: direction === "addBack" ? "in" : "out",
    quantity: qty,
    referenceType,
    referenceId,
    note: "Reversal on delete",
  });
}
