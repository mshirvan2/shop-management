"use client";

import * as React from "react";
import { Calendar } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { DATE_PRESETS } from "@/lib/constants";
import { useQueryParams } from "@/hooks/use-query-params";

export function DateFilter() {
  const { get, setParams } = useQueryParams();
  const preset = get("preset") || "thisMonth";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={preset} onValueChange={(v) => setParams({ preset: v, from: null, to: null })}>
        <SelectTrigger className="w-[160px]">
          <Calendar className="mr-1 h-4 w-4 text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {DATE_PRESETS.map((p) => (
            <SelectItem key={p.value} value={p.value}>
              {p.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {preset === "custom" && (
        <>
          <Input
            type="date"
            className="w-[150px]"
            value={get("from")}
            onChange={(e) => setParams({ from: e.target.value, preset: "custom" })}
          />
          <Input
            type="date"
            className="w-[150px]"
            value={get("to")}
            onChange={(e) => setParams({ to: e.target.value, preset: "custom" })}
          />
        </>
      )}
    </div>
  );
}
