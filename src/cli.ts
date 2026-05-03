import { Command } from "commander";
import { createReport, summarizeReport, writeReportFile } from "./report.js";
import { runStaticScan } from "./scanner.js";

const program = new Command();

program.name("skillgate").description("Audit SKILL.md files before agent installation.");

program
  .command("scan")
  .argument("<skillPath>", "Path to a SKILL.md file")
  .option("--with-compute", "Enable optional 0G Compute review")
  .option("--publish", "Publish the report to storage when configured")
  .action(async (skillPath: string) => {
    const scan = await runStaticScan(skillPath);
    const report = createReport(scan);
    const savedReport = await writeReportFile(report);

    console.log(summarizeReport(savedReport));
    console.log(`report=${savedReport.evidence.localPath}`);
    console.log(JSON.stringify(savedReport, null, 2));
  });

await program.parseAsync(process.argv);
