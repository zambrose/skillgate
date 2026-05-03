import hardhatEthers from "@nomicfoundation/hardhat-ethers";
import { defineConfig } from "hardhat/config";

const privateKey = process.env.PRIVATE_KEY;

export default defineConfig({
  plugins: [hardhatEthers],
  solidity: {
    profiles: {
      default: {
        version: "0.8.24",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200
          }
        }
      }
    }
  },
  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1"
    },
    "0g-testnet": {
      type: "http",
      chainType: "l1",
      url: process.env.ZG_CHAIN_RPC || "https://evmrpc-testnet.0g.ai",
      chainId: 16602,
      accounts: privateKey ? [privateKey] : []
    }
  }
});
