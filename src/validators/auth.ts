import { z } from "zod";
import { CURRENCIES, TIMEZONES } from "@/lib/constants";

const currencyValues = CURRENCIES.map((c) => c.value) as [string, ...string[]];
const timezoneValues = [...TIMEZONES] as [string, ...string[]];

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerSchema = z
  .object({
    shopName: z.string().min(2, "Shop name is required"),
    ownerName: z.string().min(2, "Owner name is required"),
    email: z.string().email("Enter a valid email"),
    phone: z.string().optional().default(""),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
    currency: z.enum(currencyValues).default("PKR"),
    timezone: z.enum(timezoneValues).default("Asia/Karachi"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, "Current password is required"),
    newPassword: z.string().min(6, "New password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const settingsSchema = z.object({
  shopName: z.string().min(2, "Shop name is required"),
  ownerName: z.string().min(2, "Owner name is required"),
  phone: z.string().optional().default(""),
  logo: z.string().optional().default(""),
  address: z.string().optional().default(""),
  currency: z.enum(currencyValues),
  timezone: z.enum(timezoneValues),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
