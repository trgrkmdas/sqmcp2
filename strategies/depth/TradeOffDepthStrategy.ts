import { ThoughtData } from '../../lib.js';
import { DepthAnalysisStrategy } from './DepthAnalysisStrategy.js';

/**
 * Trade-off (Ödünleşim Analizi) Depth Strategy
 * Artıları ve eksileri değerlendirmeyi ölçer
 */
export class TradeOffDepthStrategy implements DepthAnalysisStrategy {
  readonly name = 'TradeOff';

  // PERFORMANS İYİLEŞTİRMESİ: Set kullanarak O(1) lookup
  private readonly tradeOffWords = new Set([
    'ancak', 'fakat', 'ama', 'artı', 'eksi', 'avantaj', 'dezavantaj',
    'maliyet', 'fayda', 'artıları', 'eksileri', 'avantajları', 'dezavantajları',
    'artı yön', 'eksi yön', 'olumlu', 'olumsuz', 'pozitif', 'negatif',
    'karşılaştır', 'karşılaştırma', 'mukayese', 'kıyas', 'denge'
  ]);

  analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number {
    const lower = thought.dusunce.toLowerCase();
    let score = 0;

    // Ödünleşim kelimelerini say (Set kullanarak O(1) lookup)
    const tradeOffCount = Array.from(this.tradeOffWords).filter(word => 
      lower.includes(word)
    ).length;

    // Her kelime için 12 puan (max 100)
    score = Math.min(tradeOffCount * 12, 100);

    // Artı-eksi pattern'leri
    const tradeOffPatterns = [
      /(artı|avantaj).*?(eksi|dezavantaj)/gi,
      /(olumlu|pozitif).*?(olumsuz|negatif)/gi,
      /(fayda|yarar).*?(maliyet|zarar)/gi
    ];

    const patternMatches = tradeOffPatterns.reduce((count, pattern) => {
      const matches = thought.dusunce.match(pattern);
      return count + (matches ? matches.length : 0);
    }, 0);

    // Her pattern match için 25 puan ekle (çünkü hem artı hem eksi var)
    score += Math.min(patternMatches * 25, 60);

    return Math.min(score, 100);
  }

  getPromptingQuestion(score: number): string | null {
    if (score < 30) {
      return "Bu yaklaşımın artıları ve eksileri nelerdir? Avantaj ve dezavantajları değerlendirdiniz mi?";
    }
    return null;
  }
}

