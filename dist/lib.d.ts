export declare const CONSTANTS: {
    readonly MAX_THOUGHTS_TO_CHECK: 10;
    readonly MIN_COMMON_WORDS_FOR_CONTEXT: 2;
    readonly CONTEXT_WINDOW_SIZE: 30;
    readonly MIN_WORD_LENGTH: 2;
    readonly MIN_WORD_LENGTH_FOR_TOPIC: 3;
    readonly NEAR_END_THRESHOLD: 0.8;
    readonly MIN_THOUGHTS_FOR_CONCLUSION: 3;
    readonly LAST_THOUGHTS_TO_CHECK: 3;
    readonly MAX_THOUGHT_HISTORY: 1000;
    readonly MIN_CONTEXT_SIMILARITY_SCORE: 0.3;
    readonly MIN_SIGNIFICANT_WORDS_FOR_MATCH: 3;
    readonly STOP_WORDS: readonly string[];
    readonly DEPTH_WEIGHTS: {
        readonly Causality: 1.2;
        readonly Abstraction: 1.1;
        readonly Perspective: 1;
        readonly Uncertainty: 0.9;
        readonly TradeOff: 0.8;
    };
    readonly ENABLE_ANALYSIS_CACHE: true;
    readonly MAX_CACHE_SIZE: 100;
};
export interface ThoughtData {
    dusunce: string;
    dusunceNumarasi: number;
    toplamDusunceler: number;
    revizyonMu?: boolean;
    revizeEttigiDusunce?: number;
    dallandigiDusunce?: number;
    dalKimligi?: string;
    dahaFazlaDusunceGerekli?: boolean;
    sonrakiDusunceGerekli: boolean;
    zamanDamgasi?: string;
}
export interface Contradiction {
    dusunceNumarasi: number;
    aciklama: string;
    tip: 'zitlik' | 'terslik' | 'tutarsizlik';
}
export declare class SequentialThinkingServer {
    private dusunceGecmisi;
    private dallar;
    private disableThoughtLogging;
    /**
     * Chalk'ın güvenli kullanımı için helper (test ortamında chalk çalışmayabilir)
     */
    private safeChalk;
    private missingInfoStrategies;
    private depthAnalysisStrategies;
    private nlpAnalyzer;
    private analysisCache;
    constructor();
    /**
     * Düşünce geçmişini yönetir ve bellek limitini kontrol eder.
     * Limit aşıldığında en eski düşünceleri siler.
     */
    private manageThoughtHistory;
    private validateThoughtData;
    /**
     * Yeni düşünceyi önceki düşüncelerle karşılaştırarak çelişkileri tespit eder.
     * False positive'leri azaltmak için context matching ve revizyon kontrolü yapar.
     * @param newThought Yeni düşünce metni
     * @param previousThoughts Önceki düşünceler
     * @param currentThoughtData Mevcut düşünce verisi (dallanma kontrolü için)
     */
    /**
     * Yeni düşünceyi önceki düşüncelerle karşılaştırarak çelişkileri tespit eder.
     * False positive'leri azaltmak için context matching ve revizyon kontrolü yapar.
     * NLP tabanlı zaman ve olumsuzluk analizi kullanır.
     * @param newThought Yeni düşünce metni
     * @param previousThoughts Önceki düşünceler
     * @param currentThoughtData Mevcut düşünce verisi (dallanma kontrolü için)
     */
    private detectContradictions;
    /**
     * İki metin arasında ortak context olup olmadığını kontrol eder.
     * False positive'leri azaltmak için kullanılır.
     */
    /**
     * İki metin arasındaki context similarity'yi hesaplar (0-1 arası).
     * False positive'leri azaltmak için kullanılır.
     */
    private calculateContextSimilarity;
    private hasCommonContext;
    /**
     * İki metnin farklı konulardan bahsedip bahsetmediğini kontrol eder.
     * False positive'leri azaltmak için kullanılır.
     */
    private isDifferentTopic;
    /**
     * Bir sayının etrafındaki context'i çıkarır.
     */
    private extractContext;
    /**
     * Düşünce geçmişini analiz ederek eksik bilgileri tespit eder.
     * Pattern-based detection kullanarak yaygın eksiklik pattern'lerini bulur.
     *
     * STRATEGY PATTERN: Artık her pattern ayrı bir strategy class'ı olarak implement edildi.
     * Yeni pattern eklemek için sadece yeni strategy class'ı oluşturup missingInfoStrategies array'ine ekle.
     *
     * @param thoughtHistory Tüm düşünce geçmişi
     * @param currentThoughtData Mevcut düşünce verisi (dallanma kontrolü için)
     */
    private detectMissingInformation;
    /**
     * Düşünce derinliğini analiz eder (multi-dimensional scoring)
     * Proactive prompting için derinleştirici sorular oluşturur
     * Context-aware filtering: Önceki düşüncelerde ele alınan konular için soru eklemez
     */
    private analyzeDepth;
    /**
     * Cache key oluşturur (düşünce metninin hash'i)
     */
    private generateCacheKey;
    /**
     * Context-aware filtering: Önceki düşüncelerde bu konu ele alındı mı kontrol eder
     * Eğer ele alındıysa, derinleştirici soru eklemez (gereksiz tekrar önlenir)
     * ENTERPRISE ÇÖZÜM: Yüzeysel kelime kullanımı ile derin analiz arasında ayrım yapar
     */
    private shouldIncludePromptingQuestion;
    /**
     * Derin analiz için yeterli context olup olmadığını kontrol eder
     * Sadece kelime geçmesi yeterli değil, etrafında yeterli analiz içeriği olmalı
     */
    private hasSufficientContextForDeepAnalysis;
    /**
     * Regex özel karakterlerini escape eder
     */
    private escapeRegex;
    private formatThought;
    /**
     * Analiz sonuçlarını formatlar ve log için hazırlar.
     */
    private formatAnalysisResults;
    /**
     * İngilizce parametreleri Türkçe'ye map eder (backward compatibility).
     */
    private mapInputParameters;
    /**
     * Düşünce verisini hazırlar ve normalize eder.
     */
    private prepareThoughtData;
    /**
     * Düşünceyi geçmişe ekler ve dallanma yönetimini yapar.
     */
    private addThoughtToHistory;
    /**
     * Çelişki tespiti için önceki düşünceleri hazırlar.
     */
    private preparePreviousThoughtsForContradictionCheck;
    /**
     * Akıllı pencereleme: Önemli pattern'ler (hipotez, problem, karar vb.) geçmişte varsa,
     * o noktadan itibaren tüm geçmişi kullanır. Aksi halde son N düşünceyi kullanır.
     * Bu, stratejilerin geçmişteki önemli bilgilere erişmesini sağlar.
     */
    private getSmartHistoryWindow;
    /**
     * Otomatik aksiyon gereksinimlerini belirler.
     */
    private determineAutomaticActions;
    /**
     * Response objesini oluşturur.
     */
    private buildResponse;
    /**
     * Dallanma önerilip önerilmeyeceğini belirler
     */
    private shouldSuggestBranching;
    /**
     * Dallanma önerisinin sebebini döndürür
     */
    private getBranchingReason;
    processThought(input: unknown): {
        content: Array<{
            type: string;
            text: string;
        }>;
        isError?: boolean;
    };
    /**
     * Kelimenin zaman kipini analiz eder (Basit NLP)
     * Türkçe sondan eklemeli yapısına uygun suffix analizi yapar.
     */
    private analyzeVerbTense;
    /**
     * Kelimenin olumsuzluk içerip içermediğini analiz eder (Basit NLP)
     */
    private isNegativeVerb;
}
//# sourceMappingURL=lib.d.ts.map