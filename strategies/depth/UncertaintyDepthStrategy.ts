import { ThoughtData } from '../../lib.js';
import { DepthAnalysisStrategy } from './DepthAnalysisStrategy.js';

/**
 * Uncertainty (Belirsizlik Yönetimi) Depth Strategy
 * Belirsizlikleri kabul etme ve yönetmeyi ölçer
 */
export class UncertaintyDepthStrategy implements DepthAnalysisStrategy {
  readonly name = 'Uncertainty';

  // PERFORMANS İYİLEŞTİRMESİ: Set kullanarak O(1) lookup
  private readonly uncertaintyWords = new Set([
    'muhtemelen', 'olabilir', 'belki', 'kesin değil', 'olasılık',
    'risk', 'belirsiz', 'şüpheli', 'kesin olmayan', 'tahmin',
    'varsayım', 'sanırım', 'galiba', 'ihtimal', 'muhtemel',
    'olabilir ki', 'belki de', 'muhtemelen', 'olasılıkla'
  ]);

  analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number {
    const lower = thought.dusunce.toLowerCase();
    let score = 0;

    // Belirsizlik kelimelerini say (Set kullanarak O(1) lookup)
    const uncertaintyCount = Array.from(this.uncertaintyWords).filter(word => 
      lower.includes(word)
    ).length;

    // Her kelime için 15 puan (max 100)
    score = Math.min(uncertaintyCount * 15, 100);

    // Olasılık ifadeleri
    const probabilityPatterns = [
      /%?\d+\s*(yüzde|oran|ihtimal|olasılık)/gi,
      /\d+\s*üzerinden\s*\d+/gi,
      /(yüksek|düşük|orta)\s+(olasılık|ihtimal|risk)/gi
    ];

    const patternMatches = probabilityPatterns.reduce((count, pattern) => {
      const matches = thought.dusunce.match(pattern);
      return count + (matches ? matches.length : 0);
    }, 0);

    // Her pattern match için 20 puan ekle
    score += Math.min(patternMatches * 20, 50);

    return Math.min(score, 100);
  }

  getPromptingQuestion(score: number): string | null {
    if (score < 30) {
      return "Belirsizlikleri ve olasılıkları değerlendirdiniz mi? 'Muhtemelen', 'olabilir', 'risk' gibi ifadeler kullandınız mı?";
    }
    return null;
  }
}

