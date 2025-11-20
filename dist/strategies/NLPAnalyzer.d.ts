/**
 * Enterprise Seviyede NLP Analiz Modülü
 *
 * Türkçe dil yapısına uygun, performans odaklı, genişletilebilir NLP analiz fonksiyonları.
 *
 * Özellikler:
 * - Türkçe sondan eklemeli yapı desteği
 * - Performans optimizasyonu (caching, lazy evaluation)
 * - Hata toleransı
 * - Genişletilebilir yapı
 * - Test edilebilir
 */
export interface SemanticAnalysis {
    hasHypothesis: boolean;
    hasValidation: boolean;
    hasProblem: boolean;
    hasAnalysis: boolean;
    hasSolution: boolean;
    hasDecision: boolean;
    hasRiskAnalysis: boolean;
    hasAlternative: boolean;
    hasConclusion: boolean;
    tense: 'future' | 'present' | 'past' | 'unknown';
    isNegative: boolean;
    certainty: 'high' | 'medium' | 'low' | 'unknown';
    actionType: 'statement' | 'question' | 'command' | 'unknown';
}
export interface TextAnalysisResult {
    semantic: SemanticAnalysis;
    keywords: string[];
    entities: string[];
    confidence: number;
}
/**
 * Enterprise NLP Analyzer
 * Performans için caching, hata toleransı, genişletilebilir yapı
 */
export declare class NLPAnalyzer {
    private static instance;
    private analysisCache;
    private readonly MAX_CACHE_SIZE;
    private readonly CACHE_TTL;
    private constructor();
    static getInstance(): NLPAnalyzer;
    /**
     * Metni kapsamlı NLP analizinden geçirir
     * Enterprise seviyede: Caching, hata yönetimi, performans optimizasyonu
     */
    analyzeText(text: string): TextAnalysisResult;
    /**
     * Birden fazla metni toplu analiz eder (performans optimizasyonu)
     */
    analyzeTexts(texts: string[]): TextAnalysisResult[];
    /**
     * Semantic analiz: Metnin anlamsal özelliklerini tespit eder
     */
    private analyzeSemantics;
    /**
     * Hipotez tespiti: NLP tabanlı akıllı tespit
     */
    private detectHypothesis;
    /**
     * Doğrulama tespiti: NLP tabanlı akıllı tespit
     */
    private detectValidation;
    /**
     * Problem tespiti: NLP tabanlı akıllı tespit
     */
    private detectProblem;
    /**
     * Analiz tespiti: NLP tabanlı akıllı tespit
     */
    private detectAnalysis;
    /**
     * Çözüm tespiti: NLP tabanlı akıllı tespit
     */
    private detectSolution;
    /**
     * Karar tespiti: NLP tabanlı akıllı tespit
     */
    private detectDecision;
    /**
     * Risk analizi tespiti: NLP tabanlı akıllı tespit
     */
    private detectRiskAnalysis;
    /**
     * Alternatif tespiti: NLP tabanlı akıllı tespit
     */
    private detectAlternative;
    /**
     * Sonuç tespiti: NLP tabanlı akıllı tespit
     */
    private detectConclusion;
    /**
     * Zaman kipi tespiti (mevcut fonksiyondan uyarlanmış)
     */
    private detectTense;
    /**
     * Olumsuzluk tespiti (mevcut fonksiyondan uyarlanmış)
     */
    private detectNegation;
    /**
     * Kesinlik seviyesi tespiti
     */
    private detectCertainty;
    /**
     * Eylem tipi tespiti
     */
    private detectActionType;
    /**
     * Anahtar kelime çıkarımı
     */
    private extractKeywords;
    /**
     * Entity çıkarımı (basit: büyük harfle başlayan kelimeler, sayılar, vb.)
     */
    private extractEntities;
    /**
     * Güven skoru hesaplama
     */
    private calculateConfidence;
    /**
     * Metni tokenize eder (kelimelere ayırır)
     */
    private tokenize;
    /**
     * Zaman kipi analizi (mevcut fonksiyondan)
     */
    private analyzeVerbTense;
    /**
     * Olumsuzluk tespiti (mevcut fonksiyondan)
     */
    private isNegativeVerb;
    /**
     * Cache key oluşturur
     */
    private generateCacheKey;
    /**
     * Sonucu cache'e ekler
     */
    private cacheResult;
    /**
     * Boş sonuç döndürür
     */
    private getEmptyResult;
    /**
     * Cache'i temizler (test ve performans için)
     */
    clearCache(): void;
    /**
     * Cache istatistikleri
     */
    getCacheStats(): {
        size: number;
        maxSize: number;
    };
}
//# sourceMappingURL=NLPAnalyzer.d.ts.map