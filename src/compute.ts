import type { ComputeReview } from "./types.js";

export async function reviewWithCompute(_subject: string, _contents: string): Promise<ComputeReview> {
  return {
    model: "mock/pending",
    verdict: "review",
    score: 50,
    reasons: ["0G Compute integration has not been implemented yet."],
    safe_summary: "Compute review is not available in the scaffold."
  };
}

