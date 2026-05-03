import { auditSkill } from "../../src/pipeline.js";
import type { AuditFinding } from "../../src/types.js";

function formatFinding(finding: AuditFinding): string {
  return `- [${finding.severity}] ${finding.rule}: ${finding.reason}${finding.match ? ` (${finding.match})` : ""}`;
}

const skillPath = process.argv[2];

if (!skillPath) {
  console.error("Usage: npm run agent:demo -- <path-to-SKILL.md>");
  process.exit(1);
}

const report = await auditSkill(skillPath, {
  withCompute: true,
  publish: true
});
const installDecision =
  report.verdict === "allow" ? "install" : report.verdict === "review" ? "manual review required" : "deny";
const reasons = [
  ...report.findings.map(formatFinding),
  ...(report.computeReview?.reasons.map((reason) => `- [compute] ${reason}`) ?? [])
];

console.log(`proposed skill path: ${report.subject}`);
console.log(`verdict: ${report.verdict}`);
console.log("reasons:");

if (reasons.length === 0) {
  console.log("- no issues detected");
} else {
  for (const reason of reasons) {
    console.log(reason);
  }
}

console.log(`install decision: ${installDecision}`);
console.log(`storage evidence: ${report.evidence.storageRoot || report.evidence.localPath}`);

if (report.evidence.contractAddress || report.evidence.chainTxHash || report.evidence.auditId) {
  console.log(
    `chain audit info: contract=${report.evidence.contractAddress || "n/a"} tx=${report.evidence.chainTxHash || "n/a"} auditId=${report.evidence.auditId || "n/a"}`
  );
} else {
  console.log("chain audit info: unavailable");
}
