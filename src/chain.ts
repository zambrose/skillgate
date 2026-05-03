import { Contract, Interface, JsonRpcProvider, Wallet } from "ethers";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { AuditReport } from "./types.js";

const DEFAULT_CHAIN_RPC = "https://evmrpc-testnet.0g.ai";
const REGISTRY_ABI = [
  "function recordAudit(string subject, string storageRoot, string reportHash, uint256 score, string verdict) external returns (uint256 auditId)",
  "event AuditRecorded(uint256 indexed auditId, string subject, string storageRoot, string reportHash, uint256 score, string verdict, address indexed recorder)"
];

interface RegistryDeployment {
  contractAddress: string;
}

async function resolveRegistryAddress(): Promise<string | undefined> {
  if (process.env.AUDIT_REGISTRY_ADDRESS) {
    return process.env.AUDIT_REGISTRY_ADDRESS;
  }

  try {
    const deployment = JSON.parse(
      await readFile(resolve("web/reports/registry.json"), "utf8")
    ) as RegistryDeployment;
    return deployment.contractAddress;
  } catch {
    return undefined;
  }
}

export async function recordAuditOnChain(report: AuditReport): Promise<AuditReport> {
  const privateKey = process.env.PRIVATE_KEY;
  const contractAddress = await resolveRegistryAddress();
  const storageRoot = report.evidence.storageRoot;

  if (process.env.MOCK_0G === "true" || !privateKey || !contractAddress || !storageRoot) {
    return report;
  }

  try {
    const provider = new JsonRpcProvider(process.env.ZG_CHAIN_RPC || DEFAULT_CHAIN_RPC);
    const signer = new Wallet(privateKey, provider);
    const contract = new Contract(contractAddress, REGISTRY_ABI, signer);
    const iface = new Interface(REGISTRY_ABI);
    const tx = await contract.recordAudit(
      report.subject,
      storageRoot,
      report.evidence.reportHash,
      BigInt(report.finalScore),
      report.verdict
    );
    const receipt = await tx.wait();
    let auditId: string | undefined;

    for (const rawLog of receipt?.logs ?? []) {
      try {
        const parsedLog = iface.parseLog({
          topics: [...rawLog.topics],
          data: rawLog.data
        });

        if (parsedLog?.name === "AuditRecorded") {
          auditId = parsedLog.args[0]?.toString();
          break;
        }
      } catch {
        continue;
      }
    }

    return {
      ...report,
      evidence: {
        ...report.evidence,
        chainTxHash: tx.hash,
        auditId,
        contractAddress
      }
    };
  } catch {
    return report;
  }
}
