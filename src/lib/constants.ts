export const APP_NAME = "Ledgerly";
export const APP_DESCRIPTION = "Shop Management, Inventory & Profit Tracking";

export const CURRENCIES = [
  { value: "PKR", label: "PKR — Pakistani Rupee" },
  { value: "USD", label: "USD — US Dollar" },
  { value: "EUR", label: "EUR — Euro" },
  { value: "GBP", label: "GBP — British Pound" },
  { value: "INR", label: "INR — Indian Rupee" },
  { value: "AED", label: "AED — UAE Dirham" },
  { value: "SAR", label: "SAR — Saudi Riyal" },
] as const;

export const TIMEZONES = [
  "UTC",
  "Asia/Karachi",
  "Asia/Dubai",
  "Asia/Riyadh",
  "Asia/Kolkata",
  "Europe/London",
  "America/New_York",
  "America/Los_Angeles",
] as const;

export const PAYMENT_METHODS = ["cash", "bank", "card", "cheque", "online", "other"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PRODUCT_UNITS = ["pcs", "kg", "g", "ltr", "ml", "box", "pack", "dozen", "meter", "unit"] as const;

export const EXPENSE_CATEGORIES = [
  "Rent",
  "Utilities",
  "Salaries",
  "Transport",
  "Marketing",
  "Maintenance",
  "Supplies",
  "Taxes",
  "Miscellaneous",
] as const;

export const PARTY_TYPES = ["customer", "supplier"] as const;
export const PAYMENT_TYPES = ["in", "out"] as const;

export const INVENTORY_TYPES = ["in", "out", "adjustment"] as const;
export const REFERENCE_TYPES = ["purchase", "sale", "adjustment", "opening"] as const;

export const PAGE_SIZE = 10;

export const DATE_PRESETS = [
  { value: "today", label: "Today" },
  { value: "yesterday", label: "Yesterday" },
  { value: "last7", label: "Last 7 Days" },
  { value: "last30", label: "Last 30 Days" },
  { value: "thisMonth", label: "This Month" },
  { value: "lastMonth", label: "Last Month" },
  { value: "thisYear", label: "This Year" },
  { value: "custom", label: "Custom Range" },
] as const;
