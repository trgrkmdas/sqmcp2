import { ThoughtData } from '../../lib.js';
import { DepthAnalysisStrategy } from './DepthAnalysisStrategy.js';

/**
 * Abstraction (Soyutlama) Depth Strategy
 * Soyut ve somut düşünce dengesini ölçer
 */
export class AbstractionDepthStrategy implements DepthAnalysisStrategy {
  readonly name = 'Abstraction';

  // PERFORMANS İYİLEŞTİRMESİ: Set kullanarak O(1) lookup
  private readonly abstractWords = new Set([
    'kavram', 'prensip', 'yaklaşım', 'teori', 'model', 'paradigma',
    'strateji', 'metodoloji', 'framework', 'çerçeve', 'yapı',
    'sistem', 'mekanizma', 'süreç', 'dinamik', 'ilke'
  ]);

  private readonly concreteWords = new Set([
    'örnek', 'durum', 'vaka', 'senaryo', 'olay', 'olgu',
    'gerçek', 'somut', 'spesifik', 'detay', 'uygulama',
    'pratik', 'deneyim', 'test', 'gösterge'
  ]);

  analyze(thought: ThoughtData, thoughtHistory: ThoughtData[]): number {
    const lower = thought.dusunce.toLowerCase();
    let score = 0;

    // Soyut kelimeleri say (Set kullanarak O(1) lookup)
    const abstractCount = Array.from(this.abstractWords).filter(word => 
      lower.includes(word)
    ).length;

    // Somut kelimeleri say (Set kullanarak O(1) lookup)
    const concreteCount = Array.from(this.concreteWords).filter(word => 
      lower.includes(word)
    ).length;

    // Denge önemli: Hem soyut hem somut olmalı
    if (abstractCount > 0 && concreteCount > 0) {
      // İdeal: Her ikisi de var - en yüksek skor
      score = 70 + Math.min(abstractCount + concreteCount, 30);
    } else if (abstractCount > 0) {
      // Sadece soyut: orta seviye
      score = 50 + Math.min(abstractCount * 5, 30);
    } else if (concreteCount > 0) {
      // Sadece somut: düşük seviye
      score = 30 + Math.min(concreteCount * 5, 20);
    } else {
      // Hiçbiri yoksa: çok düşük skor (edge case düzeltmesi)
      score = 20;
    }

    return Math.min(score, 100);
  }

  getPromptingQuestion(score: number): string | null {
    if (score < 30) {
      return "Hem soyut kavramları hem de somut örnekleri düşünmeyi deneyin. Prensip ve uygulama arasında bağlantı kurdunuz mu?";
    }
    return null;
  }
}

