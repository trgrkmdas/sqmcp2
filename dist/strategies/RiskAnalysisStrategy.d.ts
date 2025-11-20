import { ThoughtData } from '../lib.js';
import { MissingInfoStrategy } from './MissingInfoStrategy.js';
import { NLPAnalyzer } from './NLPAnalyzer.js';
/**
 * Risk Analizi Eksikliği Strategy
 * ENTERPRISE: NLP tabanlı akıllı karar ve risk analizi tespiti
 * Karar verilmişse, risk analizi yapılmalıdır.
 */
export declare class RiskAnalysisStrategy implements MissingInfoStrategy {
    readonly name = "RiskAnalysis";
    detect(thoughtsToAnalyze: ThoughtData[], thoughtHistory: ThoughtData[], currentThoughtData?: ThoughtData, contextHelper?: {
        hasCommonContext: (text1: string, text2: string, minCommonWords: number) => boolean;
    }, nlpAnalyzer?: NLPAnalyzer): string[];
}
//# sourceMappingURL=RiskAnalysisStrategy.d.ts.map