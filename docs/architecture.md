# 0G SkillGate Architecture

0G SkillGate is a narrow pre-install audit layer for agent skills. It is designed to answer a single question before an agent adopts a `SKILL.md` file: should this skill be allowed, manually reviewed, or blocked?

## Flow

```mermaid
flowchart LR
    A[Proposed SKILL.md] --> B[Deterministic Scanner]
    B --> C[Weighted Static Score]
    B --> D[Optional 0G Compute Review]
    C --> E[Audit Report Builder]
    D --> E
    E --> F[web/reports/latest.json]
    F --> G[0G Storage Publisher]
    G --> H[storageRoot or local:// fallback]
    H --> I[AuditRegistry on 0G Chain]
    E --> J[CLI]
    E --> K[Example Agent]
    F --> L[Tiny Dashboard]
```

## Components

- `src/rules.ts`: deterministic regex-based policy rules for high-risk patterns in skill files.
- `src/scanner.ts`: reads a `SKILL.md` file and emits rule findings with matched evidence.
- `src/compute.ts`: calls a 0G Compute endpoint through the `openai` SDK when configured; otherwise returns a deterministic mock review.
- `src/report.ts`: computes scores, chooses verdicts, hashes the audit payload, and writes `web/reports/latest.json`.
- `src/storage.ts`: uploads the report to 0G Storage with `@0gfoundation/0g-ts-sdk`, or falls back to `local://web/reports/latest.json`.
- `src/chain.ts`: records `storageRoot` and `reportHash` in `AuditRegistry` when a contract address and key are available.
- `examples/agents/skillgate-agent.ts`: an example agent decision point that uses SkillGate before installation.
- `web/index.html`: static dashboard that renders the latest local report.

## Design Notes

- Static checks are deterministic by default. The same file content yields the same findings and report id.
- Compute review is optional and never required for a usable demo.
- Storage and chain persistence are opportunistic. Missing credentials do not break the audit pipeline.
- `reportHash` is derived from the substantive audit payload rather than post-publication evidence fields, so storage and chain attachment do not invalidate the hash.
