import { Command } from "commander";

const program = new Command();

program.name("skillgate").description("Audit SKILL.md files before agent installation.");

program
  .command("scan")
  .argument("<skillPath>", "Path to a SKILL.md file")
  .option("--with-compute", "Enable optional 0G Compute review")
  .option("--publish", "Publish the report to storage when configured")
  .action(async (skillPath: string) => {
    console.log(`SkillGate scaffold ready. Scan pipeline not implemented yet for ${skillPath}.`);
  });

await program.parseAsync(process.argv);

