"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  BrowserProvider,
  formatEther,
  parseEther,
  type Eip1193Provider,
} from "ethers";
import { toast } from "sonner";
import {
  HEDERA_CHAINS,
  WALLETCONNECT_PROJECT_ID,
  type Network,
} from "@/constants/app.constants";
import { useNetwork } from "@/lib/network";

export type WalletConnector = "injected" | "walletconnect";

interface EthereumWindow extends Window {
  ethereum?: Eip1193Provider & {
    on?: (event: string, listener: (...args: unknown[]) => void) => void;
    removeListener?: (
      event: string,
      listener: (...args: unknown[]) => void,
    ) => void;
  };
}

interface WalletContextValue {
  address: string | null;
  chainId: number | null;
  balanceHbar: string | null;
  connector: WalletConnector | null;
  isConnecting: boolean;
  walletConnectConfigured: boolean;
  connectInjected: () => Promise<string | null>;
  connectWalletConnect: () => Promise<string | null>;
  disconnect: () => Promise<void>;
  ensureNetworkChain: (targetNetwork: Network) => Promise<void>;
  signMessage: (message: string) => Promise<string>;
  sendHbar: (
    targetNetwork: Network,
    toEvmAddress: string,
    amountHbar: number,
  ) => Promise<string>;
  refreshBalance: () => Promise<void>;
}

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: ReactNode }) {
  const { network } = useNetwork();
  const providerRef = useRef<Eip1193Provider | null>(null);
  const wcDisconnectRef = useRef<(() => Promise<void>) | null>(null);

  const [address, setAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [balanceHbar, setBalanceHbar] = useState<string | null>(null);
  const [connector, setConnector] = useState<WalletConnector | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const refreshBalance = useCallback(async () => {
    const raw = providerRef.current;
    if (!raw || !address) {
      setBalanceHbar(null);
      return;
    }
    try {
      const browserProvider = new BrowserProvider(raw);
      const balance = await browserProvider.getBalance(address);
      const formatted = Number.parseFloat(formatEther(balance));
      setBalanceHbar(
        Number.isFinite(formatted) ? formatted.toFixed(4) : "0.0000",
      );
    } catch {
      setBalanceHbar(null);
    }
  }, [address]);

  useEffect(() => {
    void refreshBalance();
  }, [refreshBalance, chainId, network]);

  const ensureNetworkChain = useCallback(async (targetNetwork: Network) => {
    const raw = providerRef.current;
    if (!raw) throw new Error("Connect a wallet first.");
    const chain = HEDERA_CHAINS[targetNetwork];
    try {
      await raw.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: chain.chainHex }],
      });
      setChainId(chain.chainId);
    } catch (error) {
      const code = (error as { code?: number })?.code;
      if (code === 4902) {
        await raw.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: chain.chainHex,
              chainName: chain.chainName,
              rpcUrls: [chain.rpcUrl],
              blockExplorerUrls: [chain.explorerUrl],
              nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
            },
          ],
        });
        setChainId(chain.chainId);
      } else {
        throw error;
      }
    }
  }, []);

  const connectInjected = useCallback(async (): Promise<string | null> => {
    const win = window as EthereumWindow;
    if (!win.ethereum) {
      toast.error(
        "No injected EVM wallet (MetaMask / Rabby / HashPack Snap) found. Install MetaMask or use WalletConnect.",
      );
      return null;
    }
    setIsConnecting(true);
    try {
      providerRef.current = win.ethereum;
      const accounts = (await win.ethereum.request({
        method: "eth_requestAccounts",
      })) as string[];
      const account = accounts[0] ?? null;
      if (!account) throw new Error("No wallet account returned.");

      await ensureNetworkChain(network).catch(() => undefined);
      const chainHex = (await win.ethereum.request({
        method: "eth_chainId",
      })) as string;
      setChainId(Number.parseInt(chainHex, 16));
      setAddress(account);
      setConnector("injected");
      toast.success(`Connected ${account.slice(0, 6)}…${account.slice(-4)}`);
      return account;
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to connect wallet.",
      );
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [ensureNetworkChain, network]);

  const connectWalletConnect = useCallback(async (): Promise<string | null> => {
    if (!WALLETCONNECT_PROJECT_ID) {
      toast.error(
        "Set NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID in frontend .env to enable WalletConnect QR modal (HashPack, Kabila, mobile wallets).",
      );
      return null;
    }
    setIsConnecting(true);
    try {
      const { EthereumProvider } =
        await import("@walletconnect/ethereum-provider");
      const target = HEDERA_CHAINS[network];
      const wc = await EthereumProvider.init({
        projectId: WALLETCONNECT_PROJECT_ID,
        chains: [target.chainId],
        optionalChains: [296, 295, 11155111, 1],
        rpcMap: {
          296: HEDERA_CHAINS.TESTNET.rpcUrl,
          295: HEDERA_CHAINS.MAINNET.rpcUrl,
        },
        showQrModal: true,
        metadata: {
          name: "InjectionBounty",
          description: "Agent-to-agent bug bounties on Hedera",
          url: window.location.origin,
          icons: [],
        },
      });
      await wc.connect();
      providerRef.current = wc as unknown as Eip1193Provider;
      wcDisconnectRef.current = () => wc.disconnect();
      const account = wc.accounts[0] ?? null;
      setAddress(account);
      setChainId(wc.chainId);
      setConnector("walletconnect");
      if (account) {
        toast.success(`Connected ${account.slice(0, 6)}…${account.slice(-4)}`);
      }
      return account;
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "WalletConnect connection cancelled or failed.",
      );
      return null;
    } finally {
      setIsConnecting(false);
    }
  }, [network]);

  const disconnect = useCallback(async () => {
    if (wcDisconnectRef.current) {
      await wcDisconnectRef.current().catch(() => undefined);
      wcDisconnectRef.current = null;
    }
    providerRef.current = null;
    setAddress(null);
    setChainId(null);
    setBalanceHbar(null);
    setConnector(null);
  }, []);

  const signMessage = useCallback(
    async (message: string): Promise<string> => {
      const raw = providerRef.current;
      if (!raw || !address) throw new Error("Connect your wallet first.");
      const browserProvider = new BrowserProvider(raw);
      const signer = await browserProvider.getSigner();
      return signer.signMessage(message);
    },
    [address],
  );

  const sendHbar = useCallback(
    async (
      targetNetwork: Network,
      toEvmAddress: string,
      amountHbar: number,
    ): Promise<string> => {
      const raw = providerRef.current;
      if (!raw || !address) throw new Error("Connect your wallet first.");
      await ensureNetworkChain(targetNetwork);
      const browserProvider = new BrowserProvider(raw);
      const signer = await browserProvider.getSigner();
      const tx = await signer.sendTransaction({
        to: toEvmAddress,
        value: parseEther(amountHbar.toString()),
      });
      toast.info(
        `Transaction sent (${tx.hash.slice(0, 10)}…). Waiting for Hedera finality…`,
      );
      await tx.wait(1);
      await refreshBalance();
      return tx.hash;
    },
    [address, ensureNetworkChain, refreshBalance],
  );

  const value = useMemo(
    () => ({
      address,
      chainId,
      balanceHbar,
      connector,
      isConnecting,
      walletConnectConfigured: Boolean(WALLETCONNECT_PROJECT_ID),
      connectInjected,
      connectWalletConnect,
      disconnect,
      ensureNetworkChain,
      signMessage,
      sendHbar,
      refreshBalance,
    }),
    [
      address,
      chainId,
      balanceHbar,
      connector,
      isConnecting,
      connectInjected,
      connectWalletConnect,
      disconnect,
      ensureNetworkChain,
      signMessage,
      sendHbar,
      refreshBalance,
    ],
  );

  return (
    <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
  );
}

export function useWallet(): WalletContextValue {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used inside WalletProvider.");
  return ctx;
}
