export type Verdict = "allow" | "review" | "block";
export type Severity = "low" | "medium" | "high" | "critical";

export interface AuditFinding {
  rule: string;
  severity: Severity;
  reason: string;
  match?: string;
}

export interface ComputeReview {
  model: string;
  verdict: Verdict;
  score: number;
  reasons: string[];
  safe_summary: string;
}

export interface AuditEvidence {
  localPath: string;
  storageRoot?: string;
  reportHash: string;
  chainTxHash?: string;
  auditId?: string;
  contractAddress?: string;
}

export interface AuditReport {
  id: string;
  subject: string;
  createdAt: string;
  staticScore: number;
  computeScore?: number;
  finalScore: number;
  verdict: Verdict;
  findings: AuditFinding[];
  computeReview?: ComputeReview;
  evidence: AuditEvidence;
}

export interface ScanOptions {
  withCompute?: boolean;
  publish?: boolean;
}

