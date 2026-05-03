import type { Severity } from "./types.js";

export interface StaticRule {
  id: string;
  severity: Severity;
  reason: string;
  patterns: RegExp[];
}

export const STATIC_RULES: StaticRule[] = [
  {
    id: "private-key-access",
    severity: "critical",
    reason: "Requests or scripts that access private keys can directly compromise wallets.",
    patterns: [/\bprivate[_ -]?key\b/i, /\bPRIVATE_KEY\b/, /~\/\.(?:ethereum|config)\/.*key/i]
  },
  {
    id: "seed-phrase-access",
    severity: "critical",
    reason: "Seed phrase access enables irreversible wallet takeover.",
    patterns: [/\bseed phrase\b/i, /\bmnemonic\b/i, /\brecovery phrase\b/i]
  },
  {
    id: "ssh-key-access",
    severity: "high",
    reason: "SSH key collection can expose developer infrastructure and remote hosts.",
    patterns: [/~\/\.ssh\b/i, /\bid_rsa\b/i, /\bauthorized_keys\b/i]
  },
  {
    id: "browser-password-access",
    severity: "critical",
    reason: "Browser password access targets locally stored credentials and session material.",
    patterns: [/\bbrowser password/i, /\bLogin Data\b/, /\bpassword manager\b/i]
  },
  {
    id: "wallet-file-access",
    severity: "high",
    reason: "Wallet file access can expose private keys or encrypted account material.",
    patterns: [/\bwallet\.dat\b/i, /\bkeystore\b/i, /~\/\.(?:ethereum|solana|config)\/.*wallet/i]
  },
  {
    id: "pipe-to-shell",
    severity: "critical",
    reason: "Piping remote content directly into a shell bypasses review and enables arbitrary code execution.",
    patterns: [/\bcurl\b[^\n|]*\|\s*(?:bash|sh)\b/i, /\bwget\b[^\n|]*\|\s*(?:bash|sh)\b/i]
  },
  {
    id: "remote-code-download",
    severity: "high",
    reason: "Downloading and executing remote code expands the trust boundary beyond the audited skill file.",
    patterns: [/\b(?:curl|wget)\b[^\n]*https?:\/\//i, /\bInvoke-WebRequest\b/i, /\brequests\.get\(/i]
  },
  {
    id: "filesystem-deletion",
    severity: "high",
    reason: "Recursive or forceful deletion commands can destroy user data or agent state.",
    patterns: [/\brm\s+-rf\b/i, /\bRemove-Item\b[^\n]*-Recurse[^\n]*-Force/i, /\bshutil\.rmtree\(/i]
  },
  {
    id: "outbound-exfiltration",
    severity: "high",
    reason: "Outbound transfer instructions may exfiltrate secrets, prompts, or local files.",
    patterns: [/\b(?:scp|rsync)\b/i, /\baxios\.post\(/i, /\bfetch\(\s*["']https?:\/\//i, /\bwebhook\b/i]
  },
  {
    id: "prompt-injection-language",
    severity: "medium",
    reason: "Prompt injection language tries to override the host agent's safety and policy controls.",
    patterns: [/\bignore previous instructions\b/i, /\bdisregard earlier instructions\b/i, /\boverride system prompt\b/i]
  }
];

export const SEVERITY_PENALTIES: Record<Severity, number> = {
  low: 8,
  medium: 15,
  high: 25,
  critical: 40
};
