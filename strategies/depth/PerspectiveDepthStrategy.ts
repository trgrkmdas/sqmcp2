import { ThoughtData } from '../../lib.js';
import { DepthAnalysisStrategy } from './DepthAnalysisStrategy.js';

/**
 * Perspective (Perspektif Çeşitliliği) Depth Strategy
 * Farklı açılardan bakmayı ölçer
 */
export class PerspectiveDepthStrategy implements DepthAnalysisStrategy {
  readonly name = 'Perspective';

  // PERFORMANS İYİLEŞTİRMESİ: Set kullanarak O(1) lookup
  private readonly perspectiveWords = new Set([
    'alternatif', 'başka açıdan', 'diğer yandan', 'karşı görüş',
    'farklı yaklaşım', 'başka perspektif', 'diğer açı', 'karşıt görüş',
    'alternatif bakış', 'farklı görüş', 'başka bakış', 'diğer görüş',
    'karşılaştır', 'karşılaştırma', 'mukayese', 'kıyas'
  ]);

  analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number {
    const lower = thought.dusunce.toLowerCase();
    let score = 0;

    // Perspektif kelimelerini say (Set kullanarak O(1) lookup)
    const perspectiveCount = Array.from(this.perspectiveWords).filter(word => 
      lower.includes(word)
    ).length;

    // Her kelime için 20 puan (max 100)
    score = Math.min(perspectiveCount * 20, 100);

    // Alternatif senaryo ifadeleri
    const alternativePatterns = [
      /alternatif\s+\w+/gi,
      /başka\s+(bir\s+)?(yol|yaklaşım|yöntem|seçenek)/gi,
      /diğer\s+(bir\s+)?(yol|yaklaşım|yöntem|seçenek)/gi
    ];

    const patternMatches = alternativePatterns.reduce((count, pattern) => {
      const matches = thought.dusunce.match(pattern);
      return count + (matches ? matches.length : 0);
    }, 0);

    // Her pattern match için 15 puan ekle
    score += Math.min(patternMatches * 15, 50);

    return Math.min(score, 100);
  }

  getPromptingQuestion(score: number): string | null {
    if (score < 30) {
      return "Farklı açılardan bakmayı deneyin. Alternatif bir yaklaşım, başka bir perspektif veya karşıt görüş var mı?";
    }
    return null;
  }
}

