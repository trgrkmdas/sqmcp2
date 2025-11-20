import { ThoughtData } from '../../lib.js';
import { DepthAnalysisStrategy } from './DepthAnalysisStrategy.js';
/**
 * Perspective (Perspektif Çeşitliliği) Depth Strategy
 * Farklı açılardan bakmayı ölçer
 */
export declare class PerspectiveDepthStrategy implements DepthAnalysisStrategy {
    readonly name = "Perspective";
    private readonly perspectiveWords;
    analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number;
    getPromptingQuestion(score: number): string | null;
}
//# sourceMappingURL=PerspectiveDepthStrategy.d.ts.map