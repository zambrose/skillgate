import { createHash, randomUUID } from "node:crypto";
import type { AuditFinding, AuditReport, Verdict } from "./types.js";

export function scoreStaticFindings(findings: AuditFinding[]): number {
  return Math.max(0, 100 - findings.length * 10);
}

export function chooseVerdict(score: number): Verdict {
  if (score >= 85) {
    return "allow";
  }

  if (score >= 60) {
    return "review";
  }

  return "block";
}

export function createReport(subject: string, findings: AuditFinding[]): AuditReport {
  const staticScore = scoreStaticFindings(findings);
  const verdict = chooseVerdict(staticScore);
  const createdAt = new Date().toISOString();
  const id = randomUUID();
  const reportHash = createHash("sha256")
    .update(JSON.stringify({ id, subject, createdAt, findings, staticScore, verdict }))
    .digest("hex");

  return {
    id,
    subject,
    createdAt,
    staticScore,
    finalScore: staticScore,
    verdict,
    findings,
    evidence: {
      localPath: "",
      reportHash
    }
  };
}

