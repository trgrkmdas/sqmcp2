import { ThoughtData } from '../lib.js';
import { NLPAnalyzer } from './NLPAnalyzer.js';
/**
 * Eksik bilgi tespiti için Strategy pattern interface'i.
 * Her pattern ayrı bir strategy class'ı olarak implement edilir.
 */
export interface MissingInfoStrategy {
    /**
     * Strategy'nin adı (debugging ve logging için)
     */
    readonly name: string;
    /**
     * Düşünce geçmişini analiz ederek eksik bilgileri tespit eder.
     *
     * @param thoughtsToAnalyze Analiz edilecek düşünce listesi (zaten filtrelenmiş)
     * @param thoughtHistory Tüm düşünce geçmişi (fallback için)
     * @param currentThoughtData Mevcut düşünce verisi
     * @param contextHelper Context matching için helper metodlar
     * @param nlpAnalyzer NLP analiz modülü (enterprise seviyede NLP desteği)
     * @returns Tespit edilen eksik bilgi mesajları (boş array ise eksiklik yok)
     */
    detect(thoughtsToAnalyze: ThoughtData[], thoughtHistory: ThoughtData[], currentThoughtData?: ThoughtData, contextHelper?: {
        hasCommonContext: (text1: string, text2: string, minCommonWords: number) => boolean;
    }, nlpAnalyzer?: NLPAnalyzer): string[];
}
//# sourceMappingURL=MissingInfoStrategy.d.ts.map