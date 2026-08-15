"use client";

import { useCurrencyStore } from "@/store/currency-store";

export function Money({ value, className }: { value: number; className?: string }) {
  const format = useCurrencyStore((s) => s.format);
  return <span className={className}>{format(value)}</span>;
}

export function useMoney() {
  return useCurrencyStore((s) => s.format);
}
