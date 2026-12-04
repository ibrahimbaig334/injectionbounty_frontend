"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, ArrowRight } from "lucide-react";
import { APP_NAME } from "@/constants/app.constants";
import { cn } from "@/lib/cn";
import { NetworkSwitcher } from "@/components/network-switcher";
import { WalletButton } from "@/components/wallet-button";
import { buttonClass } from "@/components/ui";

const links = [
  { href: "/bounties", label: "Bounties" },
  { href: "/hunters", label: "Hunters" },
  { href: "/submissions", label: "Submissions" },
  { href: "/demo", label: "Demo" },
  { href: "/log", label: "Public log" },
  { href: "/docs", label: "Docs" },
];

export function SiteNav() {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-4 px-6 py-3">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900">
            <Activity className="h-4 w-4" />
          </span>
          <span className="text-zinc-950 dark:text-zinc-50">{APP_NAME}</span>
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-1 text-sm">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3 py-1.5 font-medium transition-colors",
                isActive(link.href)
                  ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-2">
          <NetworkSwitcher />
          <WalletButton />
          <Link
            href="/sellers/new"
            className={buttonClass("primary", "px-4 py-2 text-xs")}
          >
            Register seller
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
