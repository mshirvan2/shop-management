"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQueryParams } from "@/hooks/use-query-params";

interface Option {
  value: string;
  label: string;
}

interface FilterSelectProps {
  param: string;
  placeholder: string;
  options: Option[];
  width?: string;
}

const ALL = "__all__";

export function FilterSelect({ param, placeholder, options, width = "w-[170px]" }: FilterSelectProps) {
  const { get, setParams } = useQueryParams();
  const value = get(param) || ALL;

  return (
    <Select value={value} onValueChange={(v) => setParams({ [param]: v === ALL ? null : v })}>
      <SelectTrigger className={width}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{placeholder}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
