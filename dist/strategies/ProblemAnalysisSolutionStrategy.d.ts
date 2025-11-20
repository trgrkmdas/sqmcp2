import { ThoughtData } from '../lib.js';
import { MissingInfoStrategy } from './MissingInfoStrategy.js';
import { NLPAnalyzer } from './NLPAnalyzer.js';
/**
 * Problem-Analiz-Çözüm Pattern Strategy
 * ENTERPRISE: NLP tabanlı akıllı problem, analiz ve çözüm tespiti
 * Problem analiz edilmişse, çözüm önerilmelidir.
 */
export declare class ProblemAnalysisSolutionStrategy implements MissingInfoStrategy {
    readonly name = "ProblemAnalysisSolution";
    detect(thoughtsToAnalyze: ThoughtData[], thoughtHistory: ThoughtData[], currentThoughtData?: ThoughtData, contextHelper?: {
        hasCommonContext: (text1: string, text2: string, minCommonWords: number) => boolean;
    }, nlpAnalyzer?: NLPAnalyzer): string[];
}
//# sourceMappingURL=ProblemAnalysisSolutionStrategy.d.ts.map