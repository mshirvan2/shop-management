export interface WithId {
  _id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface Supplier extends WithId {
  shopId: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  openingBalance: number;
  currentBalance: number;
  notes: string;
}

export interface Customer extends WithId {
  shopId: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  openingBalance: number;
  currentBalance: number;
  notes: string;
}

export interface Category extends WithId {
  shopId: string;
  name: string;
  description: string;
}

export interface Product extends WithId {
  shopId: string;
  categoryId: string | null;
  supplierId: string | null;
  name: string;
  sku: string;
  barcode: string;
  purchasePrice: number;
  sellingPrice: number;
  stock: number;
  minimumStock: number;
  unit: string;
  description: string;
  category?: { _id: string; name: string } | null;
  supplier?: { _id: string; name: string } | null;
}

export interface Purchase extends WithId {
  shopId: string;
  supplierId: string;
  invoiceNo: string;
  purchaseDate: string;
  subtotal: number;
  discount: number;
  extraCharges: number;
  total: number;
  paidAmount: number;
  remainingAmount: number;
  notes: string;
  supplier?: { _id: string; name: string; company?: string } | null;
  items?: PurchaseItem[];
}

export interface PurchaseItem extends WithId {
  shopId: string;
  purchaseId: string;
  productId: string;
  qty: number;
  purchasePrice: number;
  total: number;
  product?: { _id: string; name: string; unit?: string } | null;
}

export interface Sale extends WithId {
  shopId: string;
  customerId: string | null;
  invoiceNo: string;
  saleDate: string;
  subtotal: number;
  discount: number;
  extraCharges: number;
  total: number;
  profit: number;
  receivedAmount: number;
  remainingAmount: number;
  paymentMethod: string;
  notes: string;
  customer?: { _id: string; name: string; phone?: string } | null;
  items?: SaleItem[];
}

export interface SaleItem extends WithId {
  shopId: string;
  saleId: string;
  productId: string;
  qty: number;
  purchasePrice: number;
  sellingPrice: number;
  profit: number;
  total: number;
  product?: { _id: string; name: string; unit?: string } | null;
}

export interface Expense extends WithId {
  shopId: string;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
  paymentMethod: string;
  notes: string;
}

export interface Payment extends WithId {
  shopId: string;
  partyType: "customer" | "supplier";
  partyId: string;
  type: "in" | "out";
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  reference: string;
  notes: string;
  party?: { _id: string; name: string } | null;
}

export interface InventoryEntry extends WithId {
  shopId: string;
  productId: string;
  type: "in" | "out" | "adjustment";
  quantity: number;
  previousStock: number;
  newStock: number;
  referenceType: string;
  referenceId: string | null;
  note: string;
}

export interface Paginated<T> {
  rows: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sort?: string;
  order?: "asc" | "desc";
  preset?: string;
  from?: string;
  to?: string;
  [key: string]: string | number | undefined;
}
