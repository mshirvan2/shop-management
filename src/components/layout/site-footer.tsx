import { cn } from "@/lib/utils";

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer
      className={cn(
        "border-t px-4 py-4 text-center text-xs text-muted-foreground lg:px-6",
        className
      )}
    >
      Developed by{" "}
      <a
        href="https://www.mikeshirvani.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
      >
        Michael Shirvani
      </a>
    </footer>
  );
}
