import { Command } from "commander";
import { recordAuditOnChain } from "./chain.js";
import { reviewWithCompute } from "./compute.js";
import { createReport, summarizeReport, writeReportFile } from "./report.js";
import { runStaticScan } from "./scanner.js";
import { publishReport } from "./storage.js";

const program = new Command();

program.name("skillgate").description("Audit SKILL.md files before agent installation.");

program
  .command("scan")
  .argument("<skillPath>", "Path to a SKILL.md file")
  .option("--with-compute", "Enable optional 0G Compute review")
  .option("--publish", "Publish the report to storage when configured")
  .action(async (skillPath: string, options: { withCompute?: boolean; publish?: boolean }) => {
    const scan = await runStaticScan(skillPath);
    const computeReview = options.withCompute
      ? await reviewWithCompute(scan.subject, scan.source, scan.findings)
      : undefined;
    const report = createReport({ ...scan, computeReview });
    const localReport = await writeReportFile(report);
    const publishedReport = options.publish ? await publishReport(localReport) : localReport;
    const chainReport = options.publish ? await recordAuditOnChain(publishedReport) : publishedReport;
    const savedReport = options.publish ? await writeReportFile(chainReport) : localReport;

    console.log(summarizeReport(savedReport));
    console.log(`report=${savedReport.evidence.localPath}`);
    if (savedReport.evidence.storageRoot) {
      console.log(`storage=${savedReport.evidence.storageRoot}`);
    }
    if (savedReport.evidence.contractAddress) {
      console.log(`contract=${savedReport.evidence.contractAddress}`);
    }
    if (savedReport.evidence.chainTxHash) {
      console.log(`tx=${savedReport.evidence.chainTxHash}`);
    }
    console.log(JSON.stringify(savedReport, null, 2));
  });

await program.parseAsync(process.argv);
