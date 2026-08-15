import { Types } from "mongoose";
import { Customer, Supplier, Sale, Purchase, Payment } from "@/models";
import { round2 } from "@/lib/utils";

/**
 * Customer balance = openingBalance + Σ sales.total - Σ payments(type "in")
 * A positive balance means the customer owes the shop (receivable).
 */
export async function recalcCustomerBalance(shopId: Types.ObjectId, customerId: Types.ObjectId) {
  const customer = await Customer.findOne({ _id: customerId, shopId });
  if (!customer) return;

  const [salesAgg, payAgg] = await Promise.all([
    Sale.aggregate<{ total: number }>([
      { $match: { shopId, customerId } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Payment.aggregate<{ total: number }>([
      { $match: { shopId, partyType: "customer", partyId: customerId, type: "in" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  const sales = salesAgg[0]?.total ?? 0;
  const payments = payAgg[0]?.total ?? 0;
  customer.currentBalance = round2(customer.openingBalance + sales - payments);
  await customer.save();
}

/**
 * Supplier balance = openingBalance + Σ purchases.total - Σ payments(type "out")
 * A positive balance means the shop owes the supplier (payable).
 */
export async function recalcSupplierBalance(shopId: Types.ObjectId, supplierId: Types.ObjectId) {
  const supplier = await Supplier.findOne({ _id: supplierId, shopId });
  if (!supplier) return;

  const [purchaseAgg, payAgg] = await Promise.all([
    Purchase.aggregate<{ total: number }>([
      { $match: { shopId, supplierId } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]),
    Payment.aggregate<{ total: number }>([
      { $match: { shopId, partyType: "supplier", partyId: supplierId, type: "out" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  const purchases = purchaseAgg[0]?.total ?? 0;
  const payments = payAgg[0]?.total ?? 0;
  supplier.currentBalance = round2(supplier.openingBalance + purchases - payments);
  await supplier.save();
}
