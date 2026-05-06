import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class RcaService {
  private readonly logger = new Logger(RcaService.name);

  /**
   * Derive a basic root-cause insight from a list of raw signals.
   * Returns the most common error type and a human-readable summary.
   */
  analyze(signals: any[]): { suggestedCategory: string; summary: string } {
    if (!signals || signals.length === 0) {
      return {
        suggestedCategory: 'UNKNOWN',
        summary: 'No signals available to analyze.',
      };
    }

    // Count signal types
    const typeCounts: Record<string, number> = {};
    for (const s of signals) {
      const t = s.type ?? 'UNKNOWN';
      typeCounts[t] = (typeCounts[t] ?? 0) + 1;
    }

    const dominantType = Object.entries(typeCounts).sort(
      (a, b) => b[1] - a[1],
    )[0][0];
    const uniqueMessages = [
      ...new Set(signals.map((s) => s.message).filter(Boolean)),
    ].slice(0, 3);

    let suggestedCategory = 'UNKNOWN';
    if (dominantType.includes('TIMEOUT') || dominantType.includes('LATENCY'))
      suggestedCategory = 'INFRASTRUCTURE';
    else if (
      dominantType.includes('OOM') ||
      dominantType.includes('MEMORY') ||
      dominantType.includes('CAPACITY')
    )
      suggestedCategory = 'CAPACITY';
    else if (dominantType.includes('CONFIG') || dominantType.includes('ENV'))
      suggestedCategory = 'CONFIGURATION';
    else if (
      dominantType.includes('DEPENDENCY') ||
      dominantType.includes('UPSTREAM')
    )
      suggestedCategory = 'DEPENDENCY_FAILURE';
    else if (dominantType.includes('AUTH') || dominantType.includes('SECURITY'))
      suggestedCategory = 'SECURITY';
    else if (
      dominantType.includes('BUG') ||
      dominantType.includes('ERROR') ||
      dominantType.includes('EXCEPTION')
    )
      suggestedCategory = 'CODE_BUG';

    const summary = [
      `Dominant signal type: ${dominantType} (${typeCounts[dominantType]}/${signals.length} signals)`,
      uniqueMessages.length > 0
        ? `Sample messages: ${uniqueMessages.join('; ')}`
        : '',
    ]
      .filter(Boolean)
      .join('. ');

    this.logger.log(
      `RCA analysis for ${signals.length} signals → ${suggestedCategory}: ${summary}`,
    );
    return { suggestedCategory, summary };
  }
}
