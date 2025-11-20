import { ThoughtData } from '../../lib.js';
import { DepthAnalysisStrategy } from './DepthAnalysisStrategy.js';
/**
 * Causality (Nedensellik) Depth Strategy
 * Neden-sonuç ilişkilerini tespit eder
 */
export declare class CausalityDepthStrategy implements DepthAnalysisStrategy {
    readonly name = "Causality";
    private readonly causalityWords;
    analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number;
    getPromptingQuestion(score: number): string | null;
}
//# sourceMappingURL=CausalityDepthStrategy.d.ts.map