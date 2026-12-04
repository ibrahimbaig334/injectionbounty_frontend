"use client";

import Link from "next/link";
import {
  API_DOCS_URL,
  APP_NAME,
  APP_TAGLINE,
  LIVE_NETWORK_NOTICE,
} from "@/constants/app.constants";
import { useNetwork } from "@/lib/network";

export function SiteFooter() {
  const { network } = useNetwork();

  return (
    <footer className="border-t border-zinc-200 py-8 dark:border-zinc-800">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-6 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-zinc-700 dark:text-zinc-300">
            {APP_NAME} — {APP_TAGLINE}
          </p>
          <p className="mt-1 text-xs">
            Connected to {network}. {LIVE_NETWORK_NOTICE}
          </p>
        </div>
        <div className="flex gap-4 text-xs">
          <Link
            href="/docs"
            className="hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            API docs
          </Link>
          <a
            href={API_DOCS_URL}
            target="_blank"
            rel="noreferrer"
            className="hover:text-zinc-900 dark:hover:text-zinc-100"
          >
            Swagger
          </a>
        </div>
      </div>
    </footer>
  );
}
