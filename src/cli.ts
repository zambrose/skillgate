import { Command } from "commander";
import { auditSkill } from "./pipeline.js";
import { summarizeReport } from "./report.js";

const program = new Command();

program.name("skillgate").description("Audit SKILL.md files before agent installation.");

program
  .command("scan")
  .argument("<skillPath>", "Path to a SKILL.md file")
  .option("--with-compute", "Enable optional 0G Compute review")
  .option("--publish", "Publish the report to storage when configured")
  .action(async (skillPath: string, options: { withCompute?: boolean; publish?: boolean }) => {
    const savedReport = await auditSkill(skillPath, options);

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
