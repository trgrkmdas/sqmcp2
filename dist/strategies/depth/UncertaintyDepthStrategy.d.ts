import { ThoughtData } from '../../lib.js';
import { DepthAnalysisStrategy } from './DepthAnalysisStrategy.js';
/**
 * Uncertainty (Belirsizlik Yönetimi) Depth Strategy
 * Belirsizlikleri kabul etme ve yönetmeyi ölçer
 */
export declare class UncertaintyDepthStrategy implements DepthAnalysisStrategy {
    readonly name = "Uncertainty";
    private readonly uncertaintyWords;
    analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number;
    getPromptingQuestion(score: number): string | null;
}
//# sourceMappingURL=UncertaintyDepthStrategy.d.ts.map