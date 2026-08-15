"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useQueryParams } from "@/hooks/use-query-params";

export function SearchInput({ placeholder = "Search…" }: { placeholder?: string }) {
  const { get, setParams } = useQueryParams();
  const [value, setValue] = React.useState(get("search"));
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  React.useEffect(() => {
    setValue(get("search"));
  }, [get]);

  function onChange(v: string) {
    setValue(v);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setParams({ search: v || null }), 350);
  }

  return (
    <div className="relative w-full max-w-xs">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="pl-9"
      />
    </div>
  );
}
