# 0G SkillGate Submission

## One-line Pitch

0G SkillGate is a pre-install safety gate for agent skills that detects risky `SKILL.md` behavior, scores it, publishes evidence, and lets agents refuse malicious capabilities before they are installed.

## What It Does

1. Runs deterministic checks for credential theft, destructive shell behavior, remote code download, exfiltration, and prompt injection.
2. Optionally sends the skill to 0G Compute through an OpenAI-compatible API for a second-pass risk review.
3. Generates a signed-style JSON audit artifact in `web/reports/latest.json`.
4. Publishes the artifact to 0G Storage when credentials are available, with a local fallback otherwise.
5. Records the storage root and report hash in a minimal `AuditRegistry` contract on 0G Chain.
6. Demonstrates an example agent that uses the verdict to allow or deny installation.

## Demo Script

```bash
npm install
npm run skillgate -- scan examples/skills/benign/SKILL.md
npm run skillgate -- scan examples/skills/risky/SKILL.md
MOCK_0G=true npm run skillgate -- scan examples/skills/risky/SKILL.md --with-compute --publish
npm run agent:demo -- examples/skills/risky/SKILL.md
npm run dashboard
```

## 0G Usage

- 0G Compute via `openai` SDK-compatible chat completions.
- 0G Storage via `@0gfoundation/0g-ts-sdk` `Indexer.upload(...)`.
- 0G Chain via a Hardhat-managed `AuditRegistry` contract on chain ID `16602`.

0G Galileo AuditRegistry: `0x2aA6129a557224Faf7eC238e884fc8812718F8E0`

Explorer: `https://chainscan-galileo.0g.ai/address/0x2aA6129a557224Faf7eC238e884fc8812718F8E0`

## Env Vars

```bash
ZG_SERVICE_URL=
ZG_API_SECRET=
ZG_MODEL=qwen/qwen-2.5-7b-instruct

PRIVATE_KEY=
ZG_STORAGE_RPC=https://evmrpc-testnet.0g.ai
ZG_STORAGE_INDEXER=https://indexer-storage-testnet-turbo.0g.ai
ZG_CHAIN_RPC=https://evmrpc-testnet.0g.ai
AUDIT_REGISTRY_ADDRESS=
```

## Why It Matters

OpenClaw-style skills are powerful because they are plain-text and composable. That is also the risk surface. SkillGate adds a lightweight, automatable trust boundary before an agent accepts a new capability bundle.
