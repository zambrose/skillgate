import type { AuditReport } from "./types.js";

export async function recordAuditOnChain(_report: AuditReport): Promise<AuditReport["evidence"]> {
  return {
    localPath: _report.evidence.localPath,
    reportHash: _report.evidence.reportHash
  };
}

