import { RhythmMatchResult } from '@/types/learning';

/**
 * Resamples raw amplitude metering samples into a fixed number of rounded bars
 * for side-by-side comparison against the native pacing waveform.
 */
export function resampleWaveform(samples: number[], targetBars = 18): number[] {
  if (samples.length === 0) {
    return Array.from({ length: targetBars }, () => 0.16);
  }
  if (samples.length === targetBars) {
    return samples;
  }

  const result: number[] = [];
  const step = samples.length / targetBars;

  for (let i = 0; i < targetBars; i += 1) {
    const start = Math.floor(i * step);
    const end = Math.max(start + 1, Math.min(samples.length, Math.floor((i + 1) * step)));
    let peak = 0.16;
    for (let j = start; j < end; j += 1) {
      if (samples[j] > peak) {
        peak = samples[j];
      }
    }
    result.push(Math.max(0.16, Math.min(1, peak)));
  }

  return result;
}

/**
 * Computes an honest rhythm & pacing match strictly from spoken duration vs.
 * the target native duration. Does NOT fabricate phoneme/word accuracy scores.
 */
export function evaluateRhythmMatch(
  spokenDurationMs: number,
  targetDurationMs: number,
): RhythmMatchResult {
  if (spokenDurationMs < 550) {
    return {
      pacingScore: 25,
      spokenDurationMs,
      targetDurationMs,
      verdict: 'too_short',
      verdictLabel: 'Recording was very short',
      feedbackTip: 'Tap Speak and say the full Japanese phrase before tapping Stop.',
    };
  }

  const ratio = spokenDurationMs / Math.max(800, targetDurationMs);
  const deviation = Math.abs(1 - ratio);
  const rawScore = Math.round(Math.max(35, Math.min(100, (1 - deviation * 0.85) * 100)));

  if (ratio >= 0.78 && ratio <= 1.28) {
    return {
      pacingScore: rawScore,
      spokenDurationMs,
      targetDurationMs,
      verdict: 'great_pace',
      verdictLabel: 'Great pacing match!',
      feedbackTip: 'Your timing sits right in the natural Japanese rhythm window. Try Compare Both to fine-tune tone.',
    };
  }

  if (ratio < 0.78) {
    return {
      pacingScore: rawScore,
      spokenDurationMs,
      targetDurationMs,
      verdict: 'slightly_fast',
      verdictLabel: 'A little fast',
      feedbackTip: 'Try tapping Slow and giving each Japanese syllable (mora) equal breathing room.',
    };
  }

  return {
    pacingScore: rawScore,
    spokenDurationMs,
    targetDurationMs,
    verdict: 'slightly_slow',
    verdictLabel: 'Slightly slower than native',
    feedbackTip: 'Clear and careful! Try connecting the chunks smoothly at normal speed next.',
  };
}
