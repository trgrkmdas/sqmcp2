import { ThoughtData } from '../../lib.js';
import { DepthAnalysisStrategy } from './DepthAnalysisStrategy.js';
/**
 * Abstraction (Soyutlama) Depth Strategy
 * Soyut ve somut düşünce dengesini ölçer
 */
export declare class AbstractionDepthStrategy implements DepthAnalysisStrategy {
    readonly name = "Abstraction";
    private readonly abstractWords;
    private readonly concreteWords;
    analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number;
    getPromptingQuestion(score: number): string | null;
}
//# sourceMappingURL=AbstractionDepthStrategy.d.ts.map