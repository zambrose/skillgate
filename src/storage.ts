import { Indexer, ZgFile } from "@0gfoundation/0g-ts-sdk";
import { JsonRpcProvider, Wallet } from "ethers";
import { relative } from "node:path";
import type { AuditReport } from "./types.js";

const DEFAULT_STORAGE_RPC = "https://evmrpc-testnet.0g.ai";
const DEFAULT_STORAGE_INDEXER = "https://indexer-storage-testnet-turbo.0g.ai";
type IndexerSigner = Parameters<Indexer["upload"]>[2];

function toLocalStorageRoot(localPath: string): string {
  const relativePath = relative(process.cwd(), localPath) || "web/reports/latest.json";
  return `local://${relativePath}`;
}

function getUploadedRootHash(result: { rootHash: string } | { rootHashes: string[] }): string {
  if ("rootHash" in result) {
    return result.rootHash;
  }

  return result.rootHashes[0] || "";
}

export async function publishReport(report: AuditReport): Promise<AuditReport> {
  const localPath = report.evidence.localPath;
  const privateKey = process.env.PRIVATE_KEY;

  if (!localPath) {
    throw new Error("Cannot publish a report before it has been written locally.");
  }

  if (process.env.MOCK_0G === "true" || !privateKey) {
    return {
      ...report,
      evidence: {
        ...report.evidence,
        storageRoot: toLocalStorageRoot(localPath)
      }
    };
  }

  const storageRpc = process.env.ZG_STORAGE_RPC || DEFAULT_STORAGE_RPC;
  const storageIndexer = process.env.ZG_STORAGE_INDEXER || DEFAULT_STORAGE_INDEXER;
  const provider = new JsonRpcProvider(storageRpc);
  const signer = new Wallet(privateKey, provider);
  const indexer = new Indexer(storageIndexer);
  const file = await ZgFile.fromFilePath(localPath);

  try {
    const [result, error] = await indexer.upload(file, storageRpc, signer as unknown as IndexerSigner);

    if (error) {
      throw error;
    }

    return {
      ...report,
      evidence: {
        ...report.evidence,
        storageRoot: getUploadedRootHash(result)
      }
    };
  } catch (error) {
    const fallbackRoot = toLocalStorageRoot(localPath);
    const message = error instanceof Error ? error.message : "Unknown storage error";
    return {
      ...report,
      findings: [
        ...report.findings,
        {
          rule: "storage-fallback",
          severity: "low",
          reason: `0G Storage publish failed; fell back to local storage root. ${message}`
        }
      ],
      evidence: {
        ...report.evidence,
        storageRoot: fallbackRoot
      }
    };
  } finally {
    await file.close();
  }
}
