// src/lib/seo/score.ts
//
// AI Seeker SEO Health Score — v1
//
// This is an INTERNAL diagnostic metric. It is NOT a Google ranking
// score and does not predict search position.
//
// Formula (v1):
//   Base = 100
//   Penalties:
//     - Critical issues     : −15 per unique fingerprint
//     - High issues         : −8  per unique fingerprint
//     - Medium issues       : −3  per unique fingerprint
//     - Low issues          : −1  per unique fingerprint
//     - Broken internal links: −10 per unique target
//     - Crawl failures      : −5  per unique URL
//     - PageSpeed           : (100 − avgPerformance) × 0.2  [optional]
//
// Anti-double-counting:
//   - Broken links are counted SEPARATELY and NOT included in severity counts
//   - Issue fingerprints dedupe aggregate findings (one fingerprint per check)
//   - Each penalty is applied exactly once per fingerprint

export const SCORE_FORMULA_VERSION = 'v1';

export interface ScoreInputs {
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  brokenLinkCount: number;
  crawlFailureCount: number;
  pagespeedAvgScore: number | null;
}

export interface ScoreBreakdown {
  base: number;
  criticalPenalty: number;
  highPenalty: number;
  mediumPenalty: number;
  lowPenalty: number;
  brokenLinkPenalty: number;
  crawlFailurePenalty: number;
  pagespeedPenalty: number | null; // null = data unavailable
  pagespeedAvailable: boolean;
  rawTotal: number;
  finalScore: number;
  formulaVersion: string;
}

const WEIGHTS = {
  critical: -15,
  high: -8,
  medium: -3,
  low: -1,
  brokenLink: -10,
  crawlFailure: -5,
  pagespeedMultiplier: 0.2,
};

export function computeSeoHealthScore(inputs: ScoreInputs): ScoreBreakdown {
  const base = 100;

  const criticalPenalty = inputs.criticalCount * WEIGHTS.critical;
  const highPenalty = inputs.highCount * WEIGHTS.high;
  const mediumPenalty = inputs.mediumCount * WEIGHTS.medium;
  const lowPenalty = inputs.lowCount * WEIGHTS.low;
  const brokenLinkPenalty = inputs.brokenLinkCount * WEIGHTS.brokenLink;
  const crawlFailurePenalty = inputs.crawlFailureCount * WEIGHTS.crawlFailure;

  const pagespeedAvailable = inputs.pagespeedAvgScore !== null;
  const pagespeedPenalty = pagespeedAvailable
    ? -Math.round(
        (100 - (inputs.pagespeedAvgScore as number)) *
          WEIGHTS.pagespeedMultiplier,
      )
    : null;

  const rawTotal =
    base +
    criticalPenalty +
    highPenalty +
    mediumPenalty +
    lowPenalty +
    brokenLinkPenalty +
    crawlFailurePenalty +
    (pagespeedPenalty ?? 0);

  const finalScore = Math.max(0, Math.min(100, Math.round(rawTotal)));

  return {
    base,
    criticalPenalty,
    highPenalty,
    mediumPenalty,
    lowPenalty,
    brokenLinkPenalty,
    crawlFailurePenalty,
    pagespeedPenalty,
    pagespeedAvailable,
    rawTotal,
    finalScore,
    formulaVersion: SCORE_FORMULA_VERSION,
  };
}

// ------------------------------------------------------------
// Score color band — for UI
// ------------------------------------------------------------
export type ScoreBand = 'excellent' | 'good' | 'fair' | 'poor' | 'critical';

export function scoreBand(score: number | null): ScoreBand {
  if (score === null) return 'poor';
  if (score >= 90) return 'excellent';
  if (score >= 75) return 'good';
  if (score >= 50) return 'fair';
  if (score >= 25) return 'poor';
  return 'critical';
}
