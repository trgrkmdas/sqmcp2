import { ThoughtData, CONSTANTS } from '../lib.js';
import { MissingInfoStrategy } from './MissingInfoStrategy.js';
import { NLPAnalyzer } from './NLPAnalyzer.js';

/**
 * Sonuç/Özet Eksikliği Strategy
 * ENTERPRISE: NLP tabanlı akıllı sonuç/özet tespiti
 * Düşünce süreci sona yaklaşıyorsa, özet/sonuç olmalıdır.
 */
export class ConclusionSummaryStrategy implements MissingInfoStrategy {
  readonly name = 'ConclusionSummary';

  detect(
    thoughtsToAnalyze: ThoughtData[],
    thoughtHistory: ThoughtData[],
    currentThoughtData?: ThoughtData,
    contextHelper?: {
      hasCommonContext: (text1: string, text2: string, minCommonWords: number) => boolean;
    },
    nlpAnalyzer?: NLPAnalyzer
  ): string[] {
    const missing: string[] = [];

    if (thoughtsToAnalyze.length === 0) {
      return missing;
    }

    // lastThought'u thoughtsToAnalyze'den al (tutarlılık için)
    const lastThought = thoughtsToAnalyze.length > 0 
      ? thoughtsToAnalyze[thoughtsToAnalyze.length - 1] 
      : (currentThoughtData || thoughtHistory[thoughtHistory.length - 1]);
    
    // İyileştirilmiş kontrol: Birden fazla gösterge
    const isNearEndByNumber = lastThought && lastThought.dusunceNumarasi >= lastThought.toplamDusunceler * CONSTANTS.NEAR_END_THRESHOLD;
    const isLastThoughts = thoughtsToAnalyze.length >= CONSTANTS.MIN_THOUGHTS_FOR_CONCLUSION;
    const isEnding = lastThought && !lastThought.sonrakiDusunceGerekli;
    
    // ENTERPRISE: NLP tabanlı analiz (eğer NLP analyzer mevcutsa)
    let lastThoughtsHaveConclusion = false;
    
    if (nlpAnalyzer) {
      // Son N düşünceyi NLP ile analiz et
      const lastThoughts = thoughtsToAnalyze.slice(-CONSTANTS.LAST_THOUGHTS_TO_CHECK);
      const nlpResults = nlpAnalyzer.analyzeTexts(lastThoughts.map(t => t.dusunce));
      
      // NLP ile sonuç tespiti (daha akıllı)
      lastThoughtsHaveConclusion = nlpResults.some(result => result.semantic.hasConclusion);
      
      // Güven skoru kontrolü (enterprise: daha esnek eşik)
      const avgConfidence = nlpResults.length > 0 
        ? nlpResults.reduce((sum, r) => sum + r.confidence, 0) / nlpResults.length 
        : 0;
      
      // NLP analizi düşük güvenilirlikteyse fallback'e geç (eşik: 0.2)
      // Eğer semantic özellik tespit edildiyse, güven skoru düşük olsa bile kullan
      if (avgConfidence < 0.2 && !lastThoughtsHaveConclusion) {
        lastThoughtsHaveConclusion = false; // Fallback'e geç
      }
    }
    
    // FALLBACK: Pattern-based analiz (NLP yoksa veya düşük güvenilirlikteyse)
    if (!lastThoughtsHaveConclusion) {
      lastThoughtsHaveConclusion = thoughtsToAnalyze
        .slice(-CONSTANTS.LAST_THOUGHTS_TO_CHECK)
        .some(t => {
          const lower = t.dusunce.toLowerCase();
          return lower.includes('sonuç') || 
                 lower.includes('özet') || 
                 lower.includes('özetle') ||
                 lower.includes('sonuç olarak') ||
                 lower.includes('özetlemek gerekirse');
        });
    }
    
    // DÜZELTME: Sadece son düşüncelerde özet yoksa ve süreç sona yaklaşıyorsa eksik bilgi tespit et
    // Geçmişte özet olması önemli değil, önemli olan süreç sonunda özet olması
    if (isLastThoughts && !lastThoughtsHaveConclusion) {
      // Son N düşüncede özet yoksa ve süreç bitiyorsa veya sona yaklaşıyorsa
      if (isEnding || isNearEndByNumber) {
        missing.push("Düşünce süreci sona yaklaşıyor ancak özet/sonuç yok");
      }
    }

    return missing;
  }
}

