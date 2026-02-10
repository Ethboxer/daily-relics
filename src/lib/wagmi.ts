import { http, createConfig } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";
import { injected } from "wagmi/connectors";

const chainEnv = process.env.NEXT_PUBLIC_CHAIN || "base-sepolia";

export const config = createConfig({
  chains: chainEnv === "base" ? [base] : [baseSepolia],
  connectors: [injected()],
  transports: {
    [base.id]: http(
      process.env.NEXT_PUBLIC_BASE_RPC_URL || "https://mainnet.base.org"
    ),
    [baseSepolia.id]: http(
      process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL || "https://sepolia.base.org"
    ),
  },
  ssr: true,
});
