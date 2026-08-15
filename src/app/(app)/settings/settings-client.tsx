"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import {
  settingsSchema,
  changePasswordSchema,
  type SettingsInput,
  type ChangePasswordInput,
} from "@/validators/auth";
import { updateSettings, changePassword } from "@/actions/settings";
import { CURRENCIES, TIMEZONES } from "@/lib/constants";
import { useCurrencyStore } from "@/store/currency-store";

interface Props {
  account: {
    shopName: string;
    ownerName: string;
    email: string;
    phone: string;
    address: string;
    logo: string;
    currency: string;
    timezone: string;
  };
}

export function SettingsClient({ account }: Props) {
  const router = useRouter();
  const setCurrency = useCurrencyStore((s) => s.setCurrency);

  const form = useForm<SettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      shopName: account.shopName,
      ownerName: account.ownerName,
      phone: account.phone,
      address: account.address,
      logo: account.logo,
      currency: account.currency,
      timezone: account.timezone,
    },
  });

  const pwForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  async function onSaveProfile(values: SettingsInput) {
    const res = await updateSettings(values);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    setCurrency(values.currency);
    toast({ variant: "success", title: "Settings updated" });
    router.refresh();
  }

  async function onChangePassword(values: ChangePasswordInput) {
    const res = await changePassword(values);
    if (!res.success) return toast({ variant: "destructive", title: "Error", description: res.error });
    toast({ variant: "success", title: "Password changed" });
    pwForm.reset();
  }

  return (
    <Tabs defaultValue="profile" className="max-w-3xl">
      <TabsList>
        <TabsTrigger value="profile">Shop Profile</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <Card>
          <CardHeader>
            <CardTitle>Shop Profile</CardTitle>
            <CardDescription>Update your shop information and preferences.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={form.handleSubmit(onSaveProfile)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Shop Name</Label>
                  <Input {...form.register("shopName")} />
                  {form.formState.errors.shopName && <p className="text-xs text-destructive">{form.formState.errors.shopName.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Owner Name</Label>
                  <Input {...form.register("ownerName")} />
                  {form.formState.errors.ownerName && <p className="text-xs text-destructive">{form.formState.errors.ownerName.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input value={account.email} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input {...form.register("phone")} />
                </div>
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select value={form.watch("currency")} onValueChange={(v) => form.setValue("currency", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CURRENCIES.map((c) => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Select value={form.watch("timezone")} onValueChange={(v) => form.setValue("timezone", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {TIMEZONES.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Logo URL</Label>
                  <Input {...form.register("logo")} placeholder="https://…" />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Address</Label>
                  <Textarea {...form.register("address")} />
                </div>
              </div>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="security">
        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>Use a strong password to keep your shop secure.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={pwForm.handleSubmit(onChangePassword)} className="max-w-md space-y-4">
              <div className="space-y-2">
                <Label>Current Password</Label>
                <Input type="password" {...pwForm.register("currentPassword")} />
                {pwForm.formState.errors.currentPassword && <p className="text-xs text-destructive">{pwForm.formState.errors.currentPassword.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>New Password</Label>
                <Input type="password" {...pwForm.register("newPassword")} />
                {pwForm.formState.errors.newPassword && <p className="text-xs text-destructive">{pwForm.formState.errors.newPassword.message}</p>}
              </div>
              <div className="space-y-2">
                <Label>Confirm New Password</Label>
                <Input type="password" {...pwForm.register("confirmPassword")} />
                {pwForm.formState.errors.confirmPassword && <p className="text-xs text-destructive">{pwForm.formState.errors.confirmPassword.message}</p>}
              </div>
              <Button type="submit" disabled={pwForm.formState.isSubmitting}>
                {pwForm.formState.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Update Password
              </Button>
            </form>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
