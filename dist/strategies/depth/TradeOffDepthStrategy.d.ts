import { ThoughtData } from '../../lib.js';
import { DepthAnalysisStrategy } from './DepthAnalysisStrategy.js';
/**
 * Trade-off (Ödünleşim Analizi) Depth Strategy
 * Artıları ve eksileri değerlendirmeyi ölçer
 */
export declare class TradeOffDepthStrategy implements DepthAnalysisStrategy {
    readonly name = "TradeOff";
    private readonly tradeOffWords;
    analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number;
    getPromptingQuestion(score: number): string | null;
}
//# sourceMappingURL=TradeOffDepthStrategy.d.ts.map