import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Geist, Geist_Mono } from "next/font/google";
import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_TAGLINE,
  DEFAULT_NETWORK,
  NETWORK_COOKIE,
  NETWORKS,
  type Network,
} from "@/constants/app.constants";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description: APP_DESCRIPTION,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const cookieNetwork = cookieStore.get(NETWORK_COOKIE)?.value;
  const initialNetwork: Network =
    cookieNetwork && (NETWORKS as readonly string[]).includes(cookieNetwork)
      ? (cookieNetwork as Network)
      : DEFAULT_NETWORK;

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <Providers initialNetwork={initialNetwork}>
          <SiteNav />
          <div className="flex flex-1 flex-col">{children}</div>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
