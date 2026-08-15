/**
 * Sample data seed for Shop Management.
 *
 * Seeds shop-scoped sample data (categories, suppliers, customers, products,
 * purchases, sales, payments, expenses, inventory history) for a single shop.
 *
 * Usage:
 *   node scripts/seed.mjs [shopId]
 *
 * If no shopId is passed, it defaults to the sample shop below. The shop
 * (Account) must already exist — this script does NOT create the account.
 *
 * The seed is idempotent: it wipes existing shop-scoped documents for the
 * given shopId before inserting fresh sample data.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import mongoose, { Schema } from "mongoose";

const { Types } = mongoose;

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const DEFAULT_SHOP_ID = "6a63a185bd232b13a7843f8a";
const shopIdArg = process.argv[2] || DEFAULT_SHOP_ID;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

// Load MONGODB_URI from .env.local (no dotenv dependency required)
function loadEnv() {
  if (process.env.MONGODB_URI) return;
  try {
    const raw = readFileSync(path.join(rootDir, ".env.local"), "utf8");
    for (const line of raw.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim();
      if (!(key in process.env)) process.env[key] = val;
    }
  } catch {
    /* .env.local optional if MONGODB_URI already set */
  }
}

loadEnv();

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI (set it in .env.local or the environment).");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Schemas (mirrors src/models/*)
// ---------------------------------------------------------------------------

const AccountSchema = new Schema(
  {
    shopName: String,
    ownerName: String,
    email: { type: String, unique: true, lowercase: true, trim: true },
    phone: String,
    password: { type: String, select: false },
    logo: String,
    address: String,
    currency: { type: String, default: "PKR" },
    timezone: { type: String, default: "Asia/Karachi" },
  },
  { timestamps: true }
);

const CategorySchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

const SupplierSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    name: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    openingBalance: { type: Number, default: 0 },
    currentBalance: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const CustomerSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: "" },
    email: { type: String, default: "" },
    address: { type: String, default: "" },
    openingBalance: { type: Number, default: 0 },
    currentBalance: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const ProductSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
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

const PurchaseSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    supplierId: { type: Schema.Types.ObjectId, ref: "Supplier", required: true },
    invoiceNo: { type: String, required: true },
    purchaseDate: { type: Date, required: true, default: Date.now },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    extraCharges: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paidAmount: { type: Number, default: 0 },
    remainingAmount: { type: Number, default: 0 },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const PurchaseItemSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    purchaseId: { type: Schema.Types.ObjectId, ref: "Purchase", required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    qty: { type: Number, required: true },
    purchasePrice: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: true }
);

const SaleSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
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

const SaleItemSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    saleId: { type: Schema.Types.ObjectId, ref: "Sale", required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    qty: { type: Number, required: true },
    purchasePrice: { type: Number, required: true },
    sellingPrice: { type: Number, required: true },
    profit: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: true }
);

const PaymentSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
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

const ExpenseSchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: "Miscellaneous" },
    amount: { type: Number, required: true, min: 0 },
    expenseDate: { type: Date, required: true, default: Date.now },
    paymentMethod: { type: String, default: "cash" },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const InventoryHistorySchema = new Schema(
  {
    shopId: { type: Schema.Types.ObjectId, ref: "Account", required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    type: { type: String, enum: ["in", "out", "adjustment"], required: true },
    quantity: { type: Number, required: true },
    previousStock: { type: Number, required: true },
    newStock: { type: Number, required: true },
    referenceType: {
      type: String,
      enum: ["purchase", "sale", "adjustment", "opening"],
      required: true,
    },
    referenceId: { type: Schema.Types.ObjectId, default: null },
    note: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const Account = mongoose.models.Account || mongoose.model("Account", AccountSchema);
const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);
const Supplier = mongoose.models.Supplier || mongoose.model("Supplier", SupplierSchema);
const Customer = mongoose.models.Customer || mongoose.model("Customer", CustomerSchema);
const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
const Purchase = mongoose.models.Purchase || mongoose.model("Purchase", PurchaseSchema);
const PurchaseItem =
  mongoose.models.PurchaseItem || mongoose.model("PurchaseItem", PurchaseItemSchema);
const Sale = mongoose.models.Sale || mongoose.model("Sale", SaleSchema);
const SaleItem = mongoose.models.SaleItem || mongoose.model("SaleItem", SaleItemSchema);
const Payment = mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
const Expense = mongoose.models.Expense || mongoose.model("Expense", ExpenseSchema);
const InventoryHistory =
  mongoose.models.InventoryHistory ||
  mongoose.model("InventoryHistory", InventoryHistorySchema);

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
const round2 = (n) => Math.round(n * 100) / 100;

// ---------------------------------------------------------------------------
// Seed
// ---------------------------------------------------------------------------

async function seed() {
  const shopId = new Types.ObjectId(shopIdArg);

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.log("Connected to MongoDB");

  const account = await Account.findById(shopId).lean();
  if (!account) {
    console.error(
      `No Account found for shopId ${shopIdArg}. Register the shop first, then re-run.`
    );
    await mongoose.disconnect();
    process.exit(1);
  }
  console.log(`Seeding sample data for shop: ${account.shopName} (${shopIdArg})`);

  // --- Wipe existing shop-scoped data (idempotent) ---
  const filter = { shopId };
  await Promise.all([
    Category.deleteMany(filter),
    Supplier.deleteMany(filter),
    Customer.deleteMany(filter),
    Product.deleteMany(filter),
    Purchase.deleteMany(filter),
    PurchaseItem.deleteMany(filter),
    Sale.deleteMany(filter),
    SaleItem.deleteMany(filter),
    Payment.deleteMany(filter),
    Expense.deleteMany(filter),
    InventoryHistory.deleteMany(filter),
  ]);
  console.log("Cleared existing shop-scoped data");

  // --- Categories ---
  const categories = await Category.insertMany([
    { shopId, name: "Beverages", description: "Soft drinks, juices, water" },
    { shopId, name: "Snacks", description: "Chips, biscuits, chocolates" },
    { shopId, name: "Groceries", description: "Rice, flour, oil, sugar" },
    { shopId, name: "Personal Care", description: "Soap, shampoo, toothpaste" },
    { shopId, name: "Household", description: "Detergents, cleaners" },
  ]);
  const catBy = Object.fromEntries(categories.map((c) => [c.name, c._id]));
  console.log(`Inserted ${categories.length} categories`);

  // --- Suppliers ---
  const suppliers = await Supplier.insertMany([
    {
      shopId,
      name: "Ahmed Traders",
      company: "Ahmed Traders Pvt Ltd",
      phone: "+923001112233",
      email: "sales@ahmedtraders.pk",
      address: "Jodia Bazar, Karachi",
      openingBalance: 0,
      currentBalance: 0,
    },
    {
      shopId,
      name: "Bismillah Distributors",
      company: "Bismillah Distributors",
      phone: "+923214445566",
      email: "info@bismillahdist.pk",
      address: "Hall Road, Lahore",
      openingBalance: 0,
      currentBalance: 0,
    },
    {
      shopId,
      name: "Karachi Wholesale",
      company: "Karachi Wholesale Mart",
      phone: "+923337778899",
      email: "contact@kwm.pk",
      address: "Saddar, Karachi",
      openingBalance: 0,
      currentBalance: 0,
    },
  ]);
  console.log(`Inserted ${suppliers.length} suppliers`);

  // --- Customers ---
  const customers = await Customer.insertMany([
    {
      shopId,
      name: "Walk-in Customer",
      phone: "",
      address: "",
      openingBalance: 0,
      currentBalance: 0,
    },
    {
      shopId,
      name: "Bilal Khan",
      phone: "+923451234567",
      email: "bilal@example.com",
      address: "Gulshan-e-Iqbal, Karachi",
      openingBalance: 0,
      currentBalance: 0,
    },
    {
      shopId,
      name: "Sana Malik",
      phone: "+923009876543",
      email: "sana@example.com",
      address: "DHA Phase 5, Karachi",
      openingBalance: 0,
      currentBalance: 0,
    },
    {
      shopId,
      name: "Usman Store",
      phone: "+923123334455",
      address: "North Nazimabad, Karachi",
      openingBalance: 0,
      currentBalance: 0,
    },
  ]);
  console.log(`Inserted ${customers.length} customers`);

  // --- Products ---
  const productDefs = [
    { name: "Coca Cola 1.5L", cat: "Beverages", sup: 0, sku: "BEV-001", barcode: "8901234500011", pp: 90, sp: 120, stock: 120, min: 24 },
    { name: "Nestlé Water 1.5L", cat: "Beverages", sup: 0, sku: "BEV-002", barcode: "8901234500028", pp: 45, sp: 70, stock: 200, min: 48 },
    { name: "Lay's Chips 45g", cat: "Snacks", sup: 1, sku: "SNK-001", barcode: "8901234500035", pp: 30, sp: 50, stock: 150, min: 30 },
    { name: "Oreo Biscuits", cat: "Snacks", sup: 1, sku: "SNK-002", barcode: "8901234500042", pp: 60, sp: 90, stock: 80, min: 20 },
    { name: "Basmati Rice 5kg", cat: "Groceries", sup: 2, sku: "GRO-001", barcode: "8901234500059", pp: 1100, sp: 1350, stock: 40, min: 10 },
    { name: "Cooking Oil 5L", cat: "Groceries", sup: 2, sku: "GRO-002", barcode: "8901234500066", pp: 1500, sp: 1750, stock: 35, min: 8 },
    { name: "Sugar 1kg", cat: "Groceries", sup: 2, sku: "GRO-003", barcode: "8901234500073", pp: 130, sp: 160, stock: 90, min: 20 },
    { name: "Lifebuoy Soap", cat: "Personal Care", sup: 1, sku: "PC-001", barcode: "8901234500080", pp: 55, sp: 80, stock: 100, min: 24 },
    { name: "Colgate Toothpaste 100g", cat: "Personal Care", sup: 1, sku: "PC-002", barcode: "8901234500097", pp: 120, sp: 165, stock: 60, min: 15 },
    { name: "Surf Excel 1kg", cat: "Household", sup: 0, sku: "HH-001", barcode: "8901234500103", pp: 320, sp: 400, stock: 50, min: 12 },
  ];

  const products = await Product.insertMany(
    productDefs.map((p) => ({
      shopId,
      categoryId: catBy[p.cat],
      supplierId: suppliers[p.sup]._id,
      name: p.name,
      sku: p.sku,
      barcode: p.barcode,
      purchasePrice: p.pp,
      sellingPrice: p.sp,
      stock: p.stock,
      minimumStock: p.min,
      unit: "pcs",
    }))
  );
  console.log(`Inserted ${products.length} products`);

  // Opening-stock inventory history
  await InventoryHistory.insertMany(
    products.map((prod) => ({
      shopId,
      productId: prod._id,
      type: "in",
      quantity: prod.stock,
      previousStock: 0,
      newStock: prod.stock,
      referenceType: "opening",
      note: "Opening stock",
    }))
  );

  // --- Purchases (2 invoices) ---
  const purchaseDefs = [
    {
      supplier: 0,
      invoiceNo: "PUR-0001",
      date: daysAgo(20),
      items: [
        { p: 0, qty: 60 }, // Coca Cola
        { p: 1, qty: 100 }, // Water
        { p: 9, qty: 24 }, // Surf Excel
      ],
      discount: 200,
      extraCharges: 150,
      paidRatio: 1,
    },
    {
      supplier: 2,
      invoiceNo: "PUR-0002",
      date: daysAgo(10),
      items: [
        { p: 4, qty: 20 }, // Rice
        { p: 5, qty: 15 }, // Oil
        { p: 6, qty: 40 }, // Sugar
      ],
      discount: 500,
      extraCharges: 0,
      paidRatio: 0.6,
    },
  ];

  for (const pd of purchaseDefs) {
    const items = pd.items.map((it) => {
      const prod = products[it.p];
      const total = round2(prod.purchasePrice * it.qty);
      return { productId: prod._id, qty: it.qty, purchasePrice: prod.purchasePrice, total };
    });
    const subtotal = round2(items.reduce((s, it) => s + it.total, 0));
    const total = round2(subtotal - pd.discount + pd.extraCharges);
    const paidAmount = round2(total * pd.paidRatio);
    const remainingAmount = round2(total - paidAmount);

    const purchase = await Purchase.create({
      shopId,
      supplierId: suppliers[pd.supplier]._id,
      invoiceNo: pd.invoiceNo,
      purchaseDate: pd.date,
      subtotal,
      discount: pd.discount,
      extraCharges: pd.extraCharges,
      total,
      paidAmount,
      remainingAmount,
    });

    await PurchaseItem.insertMany(
      items.map((it) => ({ shopId, purchaseId: purchase._id, ...it }))
    );

    // Payment out for paid portion
    if (paidAmount > 0) {
      await Payment.create({
        shopId,
        partyType: "supplier",
        partyId: suppliers[pd.supplier]._id,
        type: "out",
        amount: paidAmount,
        paymentMethod: "cash",
        paymentDate: pd.date,
        reference: pd.invoiceNo,
        notes: "Payment against purchase",
      });
    }

    // Supplier balance rises by remaining (payable)
    await Supplier.updateOne(
      { _id: suppliers[pd.supplier]._id },
      { $inc: { currentBalance: remainingAmount } }
    );
    console.log(`Inserted purchase ${pd.invoiceNo} (total ${total}, remaining ${remainingAmount})`);
  }

  // --- Sales (4 invoices) ---
  const saleDefs = [
    {
      customer: 1,
      invoiceNo: "INV-0001",
      date: daysAgo(7),
      items: [
        { p: 0, qty: 5 },
        { p: 2, qty: 10 },
        { p: 7, qty: 4 },
      ],
      discount: 50,
      extraCharges: 0,
      receivedRatio: 1,
      paymentMethod: "cash",
    },
    {
      customer: 2,
      invoiceNo: "INV-0002",
      date: daysAgo(5),
      items: [
        { p: 4, qty: 2 },
        { p: 5, qty: 1 },
      ],
      discount: 0,
      extraCharges: 0,
      receivedRatio: 0.5,
      paymentMethod: "card",
    },
    {
      customer: 3,
      invoiceNo: "INV-0003",
      date: daysAgo(3),
      items: [
        { p: 1, qty: 12 },
        { p: 6, qty: 8 },
        { p: 8, qty: 3 },
      ],
      discount: 30,
      extraCharges: 20,
      receivedRatio: 1,
      paymentMethod: "cash",
    },
    {
      customer: 0,
      invoiceNo: "INV-0004",
      date: daysAgo(1),
      items: [
        { p: 3, qty: 6 },
        { p: 9, qty: 2 },
      ],
      discount: 0,
      extraCharges: 0,
      receivedRatio: 1,
      paymentMethod: "cash",
    },
  ];

  for (const sd of saleDefs) {
    const items = sd.items.map((it) => {
      const prod = products[it.p];
      const total = round2(prod.sellingPrice * it.qty);
      const profit = round2((prod.sellingPrice - prod.purchasePrice) * it.qty);
      return {
        productId: prod._id,
        qty: it.qty,
        purchasePrice: prod.purchasePrice,
        sellingPrice: prod.sellingPrice,
        profit,
        total,
      };
    });
    const subtotal = round2(items.reduce((s, it) => s + it.total, 0));
    const total = round2(subtotal - sd.discount + sd.extraCharges);
    const profit = round2(items.reduce((s, it) => s + it.profit, 0) - sd.discount);
    const receivedAmount = round2(total * sd.receivedRatio);
    const remainingAmount = round2(total - receivedAmount);

    const sale = await Sale.create({
      shopId,
      customerId: customers[sd.customer]._id,
      invoiceNo: sd.invoiceNo,
      saleDate: sd.date,
      subtotal,
      discount: sd.discount,
      extraCharges: sd.extraCharges,
      total,
      profit,
      receivedAmount,
      remainingAmount,
      paymentMethod: sd.paymentMethod,
    });

    await SaleItem.insertMany(items.map((it) => ({ shopId, saleId: sale._id, ...it })));

    // Decrement stock + inventory history
    for (const it of sd.items) {
      const prod = products[it.p];
      const previousStock = prod.stock;
      const newStock = previousStock - it.qty;
      prod.stock = newStock;
      await Product.updateOne({ _id: prod._id }, { $set: { stock: newStock } });
      await InventoryHistory.create({
        shopId,
        productId: prod._id,
        type: "out",
        quantity: it.qty,
        previousStock,
        newStock,
        referenceType: "sale",
        referenceId: sale._id,
        note: `Sale ${sd.invoiceNo}`,
      });
    }

    // Payment in for received portion (skip walk-in cash tracking if you like)
    if (receivedAmount > 0) {
      await Payment.create({
        shopId,
        partyType: "customer",
        partyId: customers[sd.customer]._id,
        type: "in",
        amount: receivedAmount,
        paymentMethod: sd.paymentMethod,
        paymentDate: sd.date,
        reference: sd.invoiceNo,
        notes: "Payment against sale",
      });
    }

    // Customer balance rises by remaining (receivable)
    if (remainingAmount > 0) {
      await Customer.updateOne(
        { _id: customers[sd.customer]._id },
        { $inc: { currentBalance: remainingAmount } }
      );
    }
    console.log(`Inserted sale ${sd.invoiceNo} (total ${total}, profit ${profit}, remaining ${remainingAmount})`);
  }

  // --- Expenses ---
  const expenses = await Expense.insertMany([
    { shopId, title: "Shop Rent", category: "Rent", amount: 25000, expenseDate: daysAgo(15), paymentMethod: "bank" },
    { shopId, title: "Electricity Bill", category: "Utilities", amount: 8500, expenseDate: daysAgo(12), paymentMethod: "cash" },
    { shopId, title: "Salary - Helper", category: "Salaries", amount: 18000, expenseDate: daysAgo(6), paymentMethod: "cash" },
    { shopId, title: "Transport / Delivery", category: "Logistics", amount: 3200, expenseDate: daysAgo(4), paymentMethod: "cash" },
    { shopId, title: "Packaging Bags", category: "Miscellaneous", amount: 1500, expenseDate: daysAgo(2), paymentMethod: "cash" },
  ]);
  console.log(`Inserted ${expenses.length} expenses`);

  console.log("\n✅ Seed complete.");
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  try {
    await mongoose.disconnect();
  } catch {}
  process.exit(1);
});
