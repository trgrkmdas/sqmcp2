import { ThoughtData } from '../lib.js';
import { MissingInfoStrategy } from './MissingInfoStrategy.js';
import { NLPAnalyzer } from './NLPAnalyzer.js';
/**
 * Hipotez-Doğrulama Pattern Strategy
 * ENTERPRISE: NLP tabanlı akıllı hipotez ve doğrulama tespiti
 * Hipotez oluşturulmuşsa, doğrulanmalıdır.
 */
export declare class HypothesisValidationStrategy implements MissingInfoStrategy {
    readonly name = "HypothesisValidation";
    detect(thoughtsToAnalyze: ThoughtData[], thoughtHistory: ThoughtData[], currentThoughtData?: ThoughtData, contextHelper?: {
        hasCommonContext: (text1: string, text2: string, minCommonWords: number) => boolean;
    }, nlpAnalyzer?: NLPAnalyzer): string[];
}
//# sourceMappingURL=HypothesisValidationStrategy.d.ts.map