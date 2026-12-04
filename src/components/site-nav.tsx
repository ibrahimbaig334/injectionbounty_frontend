"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, ArrowRight } from "lucide-react";
import { APP_NAME } from "@/constants/app.constants";
import { cn } from "@/lib/cn";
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
      <div className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 px-4 py-2.5 min-[1000px]:gap-4 min-[1000px]:px-6 min-[1000px]:py-3 xl:px-10">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 font-semibold max-[400px]:mx-auto"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900">
            <Activity className="h-4 w-4" />
          </span>
          <span className="text-zinc-950 dark:text-zinc-50">{APP_NAME}</span>
        </Link>

        <div className="ml-auto flex items-center gap-2 max-[400px]:ml-0 max-[400px]:w-full max-[400px]:justify-center min-[1000px]:order-3 min-[1000px]:ml-0">
          <WalletButton />
          <Link
            href="/sellers/new"
            className={buttonClass(
              "primary",
              "px-3 py-2 text-xs min-[1000px]:px-4",
            )}
          >
            <span className="min-[1000px]:hidden">Register</span>
            <span className="hidden min-[1000px]:inline">Register seller</span>
            <ArrowRight className="hidden h-3.5 w-3.5 min-[1000px]:block" />
          </Link>
        </div>

        <nav className="order-last flex w-full flex-wrap items-center justify-center gap-1 pb-1 text-sm min-[1000px]:order-2 min-[1000px]:w-auto min-[1000px]:flex-1 min-[1000px]:justify-start min-[1000px]:pb-0">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 font-medium transition-colors",
                isActive(link.href)
                  ? "bg-zinc-100 text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50"
                  : "text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
