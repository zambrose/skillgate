import type { AuditReport } from "./types.js";

export async function publishReport(_report: AuditReport): Promise<string> {
  return "local://pending";
}

