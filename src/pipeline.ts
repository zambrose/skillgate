import { recordAuditOnChain } from "./chain.js";
import { reviewWithCompute } from "./compute.js";
import { createReport, writeReportFile } from "./report.js";
import { runStaticScan } from "./scanner.js";
import { publishReport } from "./storage.js";
import type { AuditReport, ScanOptions } from "./types.js";

export async function auditSkill(skillPath: string, options: ScanOptions = {}): Promise<AuditReport> {
  const scan = await runStaticScan(skillPath);
  const computeReview = options.withCompute
    ? await reviewWithCompute(scan.subject, scan.source, scan.findings)
    : undefined;
  const report = createReport({ ...scan, computeReview });
  const localReport = await writeReportFile(report);

  if (!options.publish) {
    return localReport;
  }

  const publishedReport = await publishReport(localReport);
  const chainReport = await recordAuditOnChain(publishedReport);
  return writeReportFile(chainReport);
}
