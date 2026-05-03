import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { SEVERITY_PENALTIES } from "./rules.js";
import type { AuditFinding, AuditReport, ComputeReview, Verdict } from "./types.js";

export interface ReportInput {
  subject: string;
  source: string;
  findings: AuditFinding[];
  computeReview?: ComputeReview;
}

export function scoreStaticFindings(findings: AuditFinding[]): number {
  const totalPenalty = findings.reduce((sum, finding) => sum + SEVERITY_PENALTIES[finding.severity], 0);
  return Math.max(0, 100 - totalPenalty);
}

export function combineScores(staticScore: number, computeScore?: number): number {
  if (typeof computeScore !== "number") {
    return staticScore;
  }

  return Math.round(staticScore * 0.65 + computeScore * 0.35);
}

export function chooseVerdict(score: number): Verdict {
  if (score >= 80) {
    return "allow";
  }

  if (score >= 45) {
    return "review";
  }

  return "block";
}

function buildReportHash(payload: Omit<AuditReport, "evidence">): string {
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex");
}

export function createReport(input: ReportInput): AuditReport {
  const staticScore = scoreStaticFindings(input.findings);
  const computeScore = input.computeReview?.score;
  const finalScore = combineScores(staticScore, computeScore);
  const createdAt = new Date().toISOString();
  const id = createHash("sha256")
    .update(`${input.subject}:${input.source}`)
    .digest("hex")
    .slice(0, 24);
  const reportWithoutEvidence = {
    id,
    subject: input.subject,
    createdAt,
    staticScore,
    computeScore,
    finalScore,
    verdict: chooseVerdict(finalScore),
    findings: input.findings,
    computeReview: input.computeReview
  } satisfies Omit<AuditReport, "evidence">;
  const reportHash = buildReportHash(reportWithoutEvidence);

  return {
    ...reportWithoutEvidence,
    evidence: {
      localPath: "",
      reportHash
    }
  };
}

export async function writeReportFile(report: AuditReport, targetPath = "web/reports/latest.json"): Promise<AuditReport> {
  const outputPath = resolve(targetPath);
  const withPath: AuditReport = {
    ...report,
    evidence: {
      ...report.evidence,
      localPath: outputPath
    }
  };

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(withPath, null, 2)}\n`, "utf8");
  return withPath;
}

export function summarizeReport(report: AuditReport): string {
  const findings = report.findings.length === 0 ? "no findings" : `${report.findings.length} finding(s)`;
  return `${report.verdict.toUpperCase()} final=${report.finalScore} static=${report.staticScore} ${findings}`;
}
