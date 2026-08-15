"use client";

import { create } from "zustand";
import { formatCurrency } from "@/lib/utils";

interface CurrencyState {
  currency: string;
  setCurrency: (c: string) => void;
  format: (amount: number) => string;
}

export const useCurrencyStore = create<CurrencyState>((set, get) => ({
  currency: "PKR",
  setCurrency: (currency) => set({ currency }),
  format: (amount) => formatCurrency(amount, get().currency),
}));
