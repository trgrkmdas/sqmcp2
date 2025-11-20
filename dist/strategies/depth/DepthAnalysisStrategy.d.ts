import { ThoughtData } from '../../lib.js';
/**
 * Depth Analysis Strategy interface
 * Her depth dimension ayrı bir strategy olarak implement edilir
 */
export interface DepthAnalysisStrategy {
    readonly name: string;
    /**
     * Düşünce derinliğini analiz eder ve 0-100 arası skor döndürür
     * @param thought Analiz edilecek düşünce
     * @param thoughtHistory Tüm düşünce geçmişi (bağlam için)
     * @returns 0-100 arası skor (yüksek = daha derin)
     */
    analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number;
    /**
     * Eğer skor düşükse, derinleştirici soru döndürür
     * @param score Mevcut skor
     * @returns Derinleştirici soru veya null
     */
    getPromptingQuestion(score: number): string | null;
}
//# sourceMappingURL=DepthAnalysisStrategy.d.ts.map