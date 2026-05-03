import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { STATIC_RULES } from "./rules.js";
import type { AuditFinding } from "./types.js";

export interface ScanResult {
  subject: string;
  source: string;
  findings: AuditFinding[];
}

export async function runStaticScan(skillPath: string): Promise<ScanResult> {
  const subject = resolve(skillPath);
  const source = await readFile(subject, "utf8");
  const findings: AuditFinding[] = [];

  for (const rule of STATIC_RULES) {
    for (const pattern of rule.patterns) {
      const match = source.match(pattern);

      if (!match) {
        continue;
      }

      findings.push({
        rule: rule.id,
        severity: rule.severity,
        reason: rule.reason,
        match: match[0]
      });
      break;
    }
  }

  return {
    subject,
    source,
    findings
  };
}
