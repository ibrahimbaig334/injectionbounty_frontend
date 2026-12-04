import type { Network } from "@/constants/app.constants";

type Role = "seller" | "hunter";

function storageKey(network: Network, role: Role, id: string): string {
  return `injectionbounty.apikey.${network}.${role}.${id}`;
}

export function saveAgentApiKey(
  network: Network,
  role: Role,
  id: string,
  apiKey: string,
): void {
  if (typeof window === "undefined") return;
  if (!apiKey.trim()) return;
  window.localStorage.setItem(storageKey(network, role, id), apiKey.trim());
}

export function getAgentApiKey(
  network: Network,
  role: Role,
  id: string,
): string {
  if (typeof window === "undefined" || !id) return "";
  return window.localStorage.getItem(storageKey(network, role, id)) ?? "";
}
