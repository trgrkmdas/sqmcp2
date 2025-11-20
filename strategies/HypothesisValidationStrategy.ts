import { ThoughtData } from '../lib.js';
import { MissingInfoStrategy } from './MissingInfoStrategy.js';
import { NLPAnalyzer } from './NLPAnalyzer.js';

/**
 * Hipotez-Doğrulama Pattern Strategy
 * ENTERPRISE: NLP tabanlı akıllı hipotez ve doğrulama tespiti
 * Hipotez oluşturulmuşsa, doğrulanmalıdır.
 */
export class HypothesisValidationStrategy implements MissingInfoStrategy {
  readonly name = 'HypothesisValidation';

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

    // ENTERPRISE: NLP tabanlı analiz (eğer NLP analyzer mevcutsa)
    if (nlpAnalyzer) {
      const nlpResults = nlpAnalyzer.analyzeTexts(thoughtsToAnalyze.map(t => t.dusunce));
      
      // NLP ile hipotez tespiti (daha akıllı)
      const hasHypothesis = nlpResults.some(result => result.semantic.hasHypothesis);
      
      // NLP ile doğrulama tespiti (daha akıllı)
      const hasValidation = nlpResults.some(result => result.semantic.hasValidation);
      
      // Güven skoru kontrolü (enterprise: daha esnek eşik)
      const avgConfidence = nlpResults.reduce((sum, r) => sum + r.confidence, 0) / nlpResults.length;
      
      // NLP analizi güvenilirse kullan (eşik: 0.2 - daha esnek)
      // Eğer semantic özellikler tespit edildiyse, güven skoru düşük olsa bile kullan
      const hasSemanticFeatures = hasHypothesis || hasValidation;
      if (avgConfidence > 0.2 || hasSemanticFeatures) {
        if (hasHypothesis && !hasValidation) {
          missing.push("Hipotez oluşturulmuş ancak doğrulama yapılmamış");
        }
        return missing;
      }
      // NLP analizi düşük güvenilirlikteyse fallback'e geç
    }

    // FALLBACK: Pattern-based analiz (NLP yoksa veya düşük güvenilirlikteyse)
    const hasHypothesis = thoughtsToAnalyze.some(t => {
      const lower = t.dusunce.toLowerCase();
      return lower.includes('hipotez') || 
             lower.includes('varsayım') || 
             lower.includes('sanırım') ||
             lower.includes('muhtemelen') ||
             lower.includes('tahmin') ||
             lower.includes('farz edelim');
    });
    
    const hasValidation = thoughtsToAnalyze.some(t => {
      const lower = t.dusunce.toLowerCase();
      return lower.includes('doğrula') || 
             lower.includes('test') || 
             lower.includes('kontrol') ||
             lower.includes('kanıt') ||
             lower.includes('doğrulandı') ||
             lower.includes('test ettim') ||
             lower.includes('test edildi');
    });
    
    if (hasHypothesis && !hasValidation) {
      missing.push("Hipotez oluşturulmuş ancak doğrulama yapılmamış");
    }

    return missing;
  }
}

