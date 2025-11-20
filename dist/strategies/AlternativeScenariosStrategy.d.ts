import { ThoughtData } from '../lib.js';
import { MissingInfoStrategy } from './MissingInfoStrategy.js';
import { NLPAnalyzer } from './NLPAnalyzer.js';
/**
 * Alternatif Senaryolar Strategy
 * ENTERPRISE: NLP tabanlı akıllı karar ve alternatif tespiti
 * Karar verilmişse, alternatif yaklaşımlar değerlendirilmelidir.
 */
export declare class AlternativeScenariosStrategy implements MissingInfoStrategy {
    readonly name = "AlternativeScenarios";
    detect(thoughtsToAnalyze: ThoughtData[], thoughtHistory: ThoughtData[], currentThoughtData?: ThoughtData, contextHelper?: {
        hasCommonContext: (text1: string, text2: string, minCommonWords: number) => boolean;
    }, nlpAnalyzer?: NLPAnalyzer): string[];
}
//# sourceMappingURL=AlternativeScenariosStrategy.d.ts.map