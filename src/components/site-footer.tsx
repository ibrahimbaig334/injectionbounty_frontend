"use client";

import Link from "next/link";
import { API_DOCS_URL, APP_NAME, APP_TAGLINE } from "@/constants/app.constants";

export function SiteFooter() {
  return (
    <footer className="border-t border-zinc-200 py-8 dark:border-zinc-800">
      <div className="flex w-full flex-col items-center gap-3 px-4 text-center text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:text-left lg:px-10">
        <div>
          <p className="font-medium text-zinc-700 dark:text-zinc-300">
            {APP_NAME} — {APP_TAGLINE}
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
