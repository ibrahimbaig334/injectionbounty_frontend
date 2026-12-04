"use client";

import { useState } from "react";
import { ChevronDown, LogOut, QrCode, Wallet } from "lucide-react";
import { useNetwork } from "@/lib/network";
import { useWallet } from "@/lib/wallet";
import { buttonClass } from "@/components/ui";

export function WalletButton() {
  const { network } = useNetwork();
  const {
    address,
    balanceHbar,
    isConnecting,
    walletConnectConfigured,
    connectInjected,
    connectWalletConnect,
    disconnect,
  } = useWallet();
  const [open, setOpen] = useState(false);

  if (address) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={buttonClass("secondary", "px-3.5 py-2 text-xs")}
        >
          <Wallet className="h-3.5 w-3.5" />
          <span className="font-mono">
            {address.slice(0, 6)}…{address.slice(-4)}
          </span>
          {balanceHbar !== null ? (
            <span className="hidden text-zinc-500 min-[1000px]:inline">
              {balanceHbar} HBAR
            </span>
          ) : null}
          <ChevronDown className="h-3.5 w-3.5" />
        </button>

        {open ? (
          <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-800 dark:bg-zinc-950">
            <p className="text-xs text-zinc-500">Connected on {network}</p>
            <p className="mt-1 break-all font-mono text-xs">{address}</p>
            {balanceHbar !== null ? (
              <p className="mt-1 text-xs font-medium">
                Balance: {balanceHbar} HBAR
              </p>
            ) : null}
            <button
              type="button"
              onClick={async () => {
                setOpen(false);
                await disconnect();
              }}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              <LogOut className="h-3.5 w-3.5" />
              Disconnect
            </button>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        disabled={isConnecting}
        onClick={() => setOpen((v) => !v)}
        className={buttonClass("secondary", "px-3.5 py-2 text-xs")}
      >
        <Wallet className="h-3.5 w-3.5" />
        {isConnecting ? (
          "Connecting…"
        ) : (
          <>
            <span className="min-[1000px]:hidden">Connect</span>
            <span className="hidden min-[1000px]:inline">Connect wallet</span>
          </>
        )}
      </button>

      {open ? (
        <div className="absolute right-0 mt-2 flex w-64 flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-800 dark:bg-zinc-950">
          <button
            type="button"
            onClick={async () => {
              setOpen(false);
              await connectInjected();
            }}
            className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-left text-xs font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
          >
            <Wallet className="h-4 w-4 shrink-0" />
            <div>
              <p>MetaMask / Browser EVM</p>
              <p className="text-[11px] font-normal text-zinc-500">
                Hedera EVM ({network})
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={async () => {
              setOpen(false);
              await connectWalletConnect();
            }}
            className="flex items-center gap-2 rounded-xl border border-zinc-200 px-3 py-2 text-left text-xs font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
          >
            <QrCode className="h-4 w-4 shrink-0" />
            <div>
              <p>WalletConnect v2</p>
              <p className="text-[11px] font-normal text-zinc-500">
                {walletConnectConfigured
                  ? "HashPack, Kabila, mobile QR"
                  : "Requires NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID"}
              </p>
            </div>
          </button>
        </div>
      ) : null}
    </div>
  );
}
