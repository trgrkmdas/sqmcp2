import { ThoughtData } from '../lib.js';
import { MissingInfoStrategy } from './MissingInfoStrategy.js';
import { NLPAnalyzer } from './NLPAnalyzer.js';
/**
 * Sonuç/Özet Eksikliği Strategy
 * ENTERPRISE: NLP tabanlı akıllı sonuç/özet tespiti
 * Düşünce süreci sona yaklaşıyorsa, özet/sonuç olmalıdır.
 */
export declare class ConclusionSummaryStrategy implements MissingInfoStrategy {
    readonly name = "ConclusionSummary";
    detect(thoughtsToAnalyze: ThoughtData[], thoughtHistory: ThoughtData[], currentThoughtData?: ThoughtData, contextHelper?: {
        hasCommonContext: (text1: string, text2: string, minCommonWords: number) => boolean;
    }, nlpAnalyzer?: NLPAnalyzer): string[];
}
//# sourceMappingURL=ConclusionSummaryStrategy.d.ts.map