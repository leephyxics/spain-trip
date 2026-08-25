"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

/** Top tab row, shown on desktop only (hidden below `sm`). */
export function TopTabs({ shareId }: { shareId: string }) {
  const pathname = usePathname();
  const base = `/trip/${shareId}`;

  return (
    <nav
      className="hidden border-b bg-background sm:flex sm:gap-1 sm:px-4"
      aria-label="주요 메뉴"
    >
      {NAV_ITEMS.map((item) => {
        const href = item.segment ? `${base}/${item.segment}` : base;
        const active =
          item.segment === ""
            ? pathname === base
            : pathname.startsWith(`${base}/${item.segment}`);
        const Icon = item.icon;
        return (
          <Link
            key={item.segment}
            href={href}
            className={cn(
              "flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors",
              active
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            <Icon className="size-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
