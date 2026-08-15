"use client";

import { useEffect } from "react";
import { useCurrencyStore } from "@/store/currency-store";

export function CurrencyInit({ currency }: { currency: string }) {
  const setCurrency = useCurrencyStore((s) => s.setCurrency);
  useEffect(() => {
    setCurrency(currency);
  }, [currency, setCurrency]);
  return null;
}
