"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ALL_NAV_ITEMS } from "@/lib/nav";
import { useUIStore } from "@/store/ui-store";
import { globalSearch, type SearchHit } from "@/actions/search";

export function CommandPalette() {
  const router = useRouter();
  const { commandOpen, setCommandOpen, toggleCommand } = useUIStore();
  const [term, setTerm] = React.useState("");
  const [hits, setHits] = React.useState<SearchHit[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleCommand();
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [toggleCommand]);

  React.useEffect(() => {
    if (!term.trim()) {
      setHits([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      const res = await globalSearch(term);
      setHits(res);
      setLoading(false);
    }, 250);
    return () => clearTimeout(t);
  }, [term]);

  function go(href: string) {
    setCommandOpen(false);
    setTerm("");
    router.push(href);
  }

  const groups = ["Products", "Customers", "Suppliers", "Sales", "Purchases"] as const;

  return (
    <CommandDialog open={commandOpen} onOpenChange={setCommandOpen}>
      <CommandInput
        placeholder="Search products, customers, invoices…"
        value={term}
        onValueChange={setTerm}
      />
      <CommandList>
        <CommandEmpty>{loading ? "Searching…" : "No results found."}</CommandEmpty>
        {!term && (
          <CommandGroup heading="Navigate">
            {ALL_NAV_ITEMS.map((item) => (
              <CommandItem key={item.href} value={item.label} onSelect={() => go(item.href)}>
                <item.icon className="h-4 w-4 text-muted-foreground" />
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
        {groups.map((group) => {
          const items = hits.filter((h) => h.group === group);
          if (!items.length) return null;
          return (
            <CommandGroup key={group} heading={group}>
              {items.map((hit) => (
                <CommandItem key={hit.id} value={`${hit.group}-${hit.label}-${hit.id}`} onSelect={() => go(hit.href)}>
                  <div className="flex flex-col">
                    <span className="text-sm">{hit.label}</span>
                    <span className="text-xs text-muted-foreground">{hit.sublabel}</span>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          );
        })}
      </CommandList>
    </CommandDialog>
  );
}
