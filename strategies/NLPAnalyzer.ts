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
  confidence: number; // 0-1 arası güven skoru
}

/**
 * Enterprise NLP Analyzer
 * Performans için caching, hata toleransı, genişletilebilir yapı
 */
export class NLPAnalyzer {
  private static instance: NLPAnalyzer;
  private analysisCache: Map<string, TextAnalysisResult> = new Map();
  private readonly MAX_CACHE_SIZE = 500;
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 dakika

  private constructor() {
    // Singleton pattern
  }

  public static getInstance(): NLPAnalyzer {
    if (!NLPAnalyzer.instance) {
      NLPAnalyzer.instance = new NLPAnalyzer();
    }
    return NLPAnalyzer.instance;
  }

  /**
   * Metni kapsamlı NLP analizinden geçirir
   * Enterprise seviyede: Caching, hata yönetimi, performans optimizasyonu
   */
  public analyzeText(text: string): TextAnalysisResult {
    if (!text || text.trim().length === 0) {
      return this.getEmptyResult();
    }

    // Cache kontrolü
    const cacheKey = this.generateCacheKey(text);
    const cached = this.analysisCache.get(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const normalizedText = text.toLowerCase().trim();
      const words = this.tokenize(normalizedText);
      
      const semantic = this.analyzeSemantics(normalizedText, words);
      const keywords = this.extractKeywords(normalizedText, words);
      const entities = this.extractEntities(normalizedText, words);
      const confidence = this.calculateConfidence(semantic, keywords, entities);

      const result: TextAnalysisResult = {
        semantic,
        keywords,
        entities,
        confidence
      };

      // Cache'e ekle
      this.cacheResult(cacheKey, result);

      return result;
    } catch (error) {
      // Hata toleransı: Hata durumunda boş sonuç döndür
      console.error('NLP Analysis error:', error);
      return this.getEmptyResult();
    }
  }

  /**
   * Birden fazla metni toplu analiz eder (performans optimizasyonu)
   */
  public analyzeTexts(texts: string[]): TextAnalysisResult[] {
    return texts.map(text => this.analyzeText(text));
  }

  /**
   * Semantic analiz: Metnin anlamsal özelliklerini tespit eder
   */
  private analyzeSemantics(text: string, words: string[]): SemanticAnalysis {
    return {
      hasHypothesis: this.detectHypothesis(text, words),
      hasValidation: this.detectValidation(text, words),
      hasProblem: this.detectProblem(text, words),
      hasAnalysis: this.detectAnalysis(text, words),
      hasSolution: this.detectSolution(text, words),
      hasDecision: this.detectDecision(text, words),
      hasRiskAnalysis: this.detectRiskAnalysis(text, words),
      hasAlternative: this.detectAlternative(text, words),
      hasConclusion: this.detectConclusion(text, words),
      tense: this.detectTense(words),
      isNegative: this.detectNegation(text, words),
      certainty: this.detectCertainty(text, words),
      actionType: this.detectActionType(text, words)
    };
  }

  /**
   * Hipotez tespiti: NLP tabanlı akıllı tespit
   */
  private detectHypothesis(text: string, words: string[]): boolean {
    // Açık hipotez ifadeleri
    const explicitMarkers = [
      'hipotez', 'varsayım', 'farz edelim', 'farz ediyorum',
      'hipotez olarak', 'varsayalım', 'varsayıyorum'
    ];
    if (explicitMarkers.some(marker => text.includes(marker))) {
      return true;
    }

    // Belirsizlik ifadeleri (hipotez göstergesi)
    const uncertaintyMarkers = [
      'sanırım', 'galiba', 'muhtemelen', 'olabilir', 'belki',
      'tahmin', 'tahminim', 'düşünüyorum ki', 'zannederim'
    ];
    if (uncertaintyMarkers.some(marker => text.includes(marker))) {
      return true;
    }

    // Gelecek zaman + belirsizlik kombinasyonu
    const hasFutureTense = words.some(w => this.analyzeVerbTense(w) === 'future');
    const hasUncertainty = uncertaintyMarkers.some(marker => text.includes(marker));
    if (hasFutureTense && hasUncertainty) {
      return true;
    }

    return false;
  }

  /**
   * Doğrulama tespiti: NLP tabanlı akıllı tespit
   */
  private detectValidation(text: string, words: string[]): boolean {
    // Açık doğrulama ifadeleri
    const validationMarkers = [
      'doğrula', 'doğruladım', 'doğrulandı', 'doğrulama',
      'test', 'test ettim', 'test edildi', 'test ediyorum',
      'kontrol', 'kontrol ettim', 'kontrol edildi',
      'kanıt', 'kanıtladım', 'kanıtlandı',
      'onayla', 'onayladım', 'onaylandı',
      'geçerli', 'geçerliliği', 'geçerlilik'
    ];
    
    if (validationMarkers.some(marker => text.includes(marker))) {
      return true;
    }

    // Geçmiş zaman + doğrulama fiilleri
    const hasPastTense = words.some(w => this.analyzeVerbTense(w) === 'past');
    const validationVerbs = ['test', 'kontrol', 'doğrula', 'kanıt', 'onayla'];
    if (hasPastTense && validationVerbs.some(verb => text.includes(verb))) {
      return true;
    }

    return false;
  }

  /**
   * Problem tespiti: NLP tabanlı akıllı tespit
   */
  private detectProblem(text: string, words: string[]): boolean {
    const problemMarkers = [
      'problem', 'sorun', 'zorluk', 'engel', 'sıkıntı',
      'hata', 'hatalı', 'yanlış', 'eksik', 'yetersiz',
      'başarısız', 'çalışmıyor', 'işe yaramıyor'
    ];
    
    return problemMarkers.some(marker => text.includes(marker));
  }

  /**
   * Analiz tespiti: NLP tabanlı akıllı tespit
   */
  private detectAnalysis(text: string, words: string[]): boolean {
    // Açık analiz ifadeleri
    const analysisMarkers = [
      'analiz', 'analiz ettim', 'analiz edildi', 'analiz ediyorum',
      'incele', 'inceledim', 'incelendi', 'inceliyorum',
      'değerlendir', 'değerlendirdim', 'değerlendirildi',
      'araştır', 'araştırdım', 'araştırıldı',
      'gözden geçir', 'gözden geçirdim', 'gözden geçirildi',
      'inceleme', 'değerlendirme', 'araştırma'
    ];
    
    if (analysisMarkers.some(marker => text.includes(marker))) {
      return true;
    }

    // Geçmiş zaman + analiz fiilleri
    const hasPastTense = words.some(w => this.analyzeVerbTense(w) === 'past');
    const analysisVerbs = ['analiz', 'incele', 'değerlendir', 'araştır'];
    if (hasPastTense && analysisVerbs.some(verb => text.includes(verb))) {
      return true;
    }

    return false;
  }

  /**
   * Çözüm tespiti: NLP tabanlı akıllı tespit
   */
  private detectSolution(text: string, words: string[]): boolean {
    const solutionMarkers = [
      'çözüm', 'çözmek', 'çözdüm', 'çözdük', 'çözüldü', 'çözüyor',
      'hall et', 'hall ettim', 'hall edildi',
      'düzelt', 'düzelttim', 'düzeldi', 'düzeltiyorum',
      'çöz', 'çözüyorum', 'çözeceğim',
      'başarılı', 'başardım', 'başarıldı'
    ];
    
    return solutionMarkers.some(marker => text.includes(marker));
  }

  /**
   * Karar tespiti: NLP tabanlı akıllı tespit
   */
  private detectDecision(text: string, words: string[]): boolean {
    const decisionMarkers = [
      'karar', 'karar verdim', 'karar verildi', 'karar veriyorum',
      'seçim', 'seçtim', 'seçildi', 'seçiyorum',
      'tercih', 'tercih ettim', 'tercih edildi',
      'belirledim', 'belirlendi', 'belirliyorum'
    ];
    
    return decisionMarkers.some(marker => text.includes(marker));
  }

  /**
   * Risk analizi tespiti: NLP tabanlı akıllı tespit
   */
  private detectRiskAnalysis(text: string, words: string[]): boolean {
    const riskMarkers = [
      'risk', 'riskler', 'risk analizi', 'risk değerlendirmesi',
      'sakınca', 'sakıncalar', 'dezavantaj', 'dezavantajlar',
      'olumsuz', 'olumsuzluk', 'olumsuzluklar',
      'zarar', 'zararlar', 'tehlike', 'tehlikeler'
    ];
    
    return riskMarkers.some(marker => text.includes(marker));
  }

  /**
   * Alternatif tespiti: NLP tabanlı akıllı tespit
   */
  private detectAlternative(text: string, words: string[]): boolean {
    // Açık alternatif ifadeleri
    const alternativeMarkers = [
      'alternatif', 'alternatifler', 'alternatif yaklaşım',
      'başka', 'başka bir', 'diğer', 'diğer bir',
      'seçenek', 'seçenekler', 'opsiyon', 'opsiyonlar',
      'karşılaştır', 'karşılaştırdım', 'karşılaştırma'
    ];
    
    if (alternativeMarkers.some(marker => text.includes(marker))) {
      return true;
    }

    // ENTERPRISE: Kombinasyon tespiti
    // "A ve B değerlendirdim" → Alternatif değerlendirme
    const hasComparison = text.includes(' ve ') || text.includes(' ile ') || text.includes(' karşılaştır');
    const hasEvaluation = text.includes('değerlendir') || text.includes('karşılaştır');
    
    if (hasComparison && hasEvaluation) {
      return true;
    }

    // "A, B, C" gibi liste formatları (virgülle ayrılmış seçenekler)
    const listPattern = /[A-ZÇĞİÖŞÜ][a-zçğıöşü]+(\s*,\s*[A-ZÇĞİÖŞÜ][a-zçğıöşü]+)+/;
    if (listPattern.test(text) && hasEvaluation) {
      return true;
    }
    
    return false;
  }

  /**
   * Sonuç tespiti: NLP tabanlı akıllı tespit
   */
  private detectConclusion(text: string, words: string[]): boolean {
    const conclusionMarkers = [
      'sonuç', 'sonuç olarak', 'sonuçta',
      'özet', 'özetle', 'özetlemek gerekirse',
      'kısaca', 'kısacası', 'özetlersek'
    ];
    
    return conclusionMarkers.some(marker => text.includes(marker));
  }

  /**
   * Zaman kipi tespiti (mevcut fonksiyondan uyarlanmış)
   */
  private detectTense(words: string[]): 'future' | 'present' | 'past' | 'unknown' {
    for (const word of words) {
      const tense = this.analyzeVerbTense(word);
      if (tense !== 'unknown') {
        return tense;
      }
    }
    return 'unknown';
  }

  /**
   * Olumsuzluk tespiti (mevcut fonksiyondan uyarlanmış)
   */
  private detectNegation(text: string, words: string[]): boolean {
    for (const word of words) {
      if (this.isNegativeVerb(word)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Kesinlik seviyesi tespiti
   */
  private detectCertainty(text: string, words: string[]): 'high' | 'medium' | 'low' | 'unknown' {
    const highCertainty = ['kesinlikle', 'mutlaka', 'muhakkak', 'elbette', 'şüphesiz'];
    const mediumCertainty = ['muhtemelen', 'olabilir', 'sanırım', 'galiba'];
    const lowCertainty = ['belki', 'ihtimal', 'olasılık', 'zannederim'];

    if (highCertainty.some(marker => text.includes(marker))) {
      return 'high';
    }
    if (mediumCertainty.some(marker => text.includes(marker))) {
      return 'medium';
    }
    if (lowCertainty.some(marker => text.includes(marker))) {
      return 'low';
    }
    return 'unknown';
  }

  /**
   * Eylem tipi tespiti
   */
  private detectActionType(text: string, words: string[]): 'statement' | 'question' | 'command' | 'unknown' {
    // Soru işareti veya soru kelimeleri
    if (text.includes('?') || /^(neden|nasıl|ne|kim|nerede|ne zaman|hangi)/i.test(text.trim())) {
      return 'question';
    }
    
    // Emir kipi (2. tekil şahıs, olumsuz emir)
    if (/[ae]l[ıiuü]m$/.test(text) || /m[ae]$/.test(text) || /m[ae]y[ıiuü]n$/.test(text)) {
      return 'command';
    }
    
    return 'statement';
  }

  /**
   * Anahtar kelime çıkarımı
   */
  private extractKeywords(text: string, words: string[]): string[] {
    const stopWords = ['bir', 'bu', 'şu', 'o', 'ile', 'için', 'gibi', 'kadar', 'daha', 'en', 'çok', 'az', 've', 'de', 'da', 'ki', 'mi', 'mu', 'mü'];
    const keywords = words
      .filter(w => w.length > 2 && !stopWords.includes(w))
      .filter((w, i, arr) => arr.indexOf(w) === i) // Unique
      .slice(0, 10); // İlk 10 keyword
    
    return keywords;
  }

  /**
   * Entity çıkarımı (basit: büyük harfle başlayan kelimeler, sayılar, vb.)
   */
  private extractEntities(text: string, words: string[]): string[] {
    // Basit entity tespiti (geliştirilebilir)
    const entities: string[] = [];
    
    // Sayılar
    const numbers = text.match(/\d+/g);
    if (numbers) {
      entities.push(...numbers);
    }
    
    // Büyük harfle başlayan kelimeler (özel isimler)
    const properNouns = text.match(/\b[A-ZÇĞİÖŞÜ][a-zçğıöşü]+/g);
    if (properNouns) {
      entities.push(...properNouns);
    }
    
    return entities;
  }

  /**
   * Güven skoru hesaplama
   */
  private calculateConfidence(
    semantic: SemanticAnalysis,
    keywords: string[],
    entities: string[]
  ): number {
    let score = 0;
    let maxScore = 0;

    // Semantic özellikler
    const semanticFeatures = [
      semantic.hasHypothesis, semantic.hasValidation, semantic.hasProblem,
      semantic.hasAnalysis, semantic.hasSolution, semantic.hasDecision,
      semantic.hasRiskAnalysis, semantic.hasAlternative, semantic.hasConclusion
    ];
    semanticFeatures.forEach(feature => {
      maxScore += 1;
      if (feature) score += 1;
    });

    // Zaman kipi tespit edildi mi?
    maxScore += 1;
    if (semantic.tense !== 'unknown') score += 1;

    // Keywords var mı?
    maxScore += 1;
    if (keywords.length > 0) score += 1;

    return maxScore > 0 ? score / maxScore : 0;
  }

  /**
   * Metni tokenize eder (kelimelere ayırır)
   */
  private tokenize(text: string): string[] {
    return text
      .split(/\s+/)
      .map(w => w.replace(/[.,!?;:()\[\]{}'"]/g, ''))
      .filter(w => w.length > 0);
  }

  /**
   * Zaman kipi analizi (mevcut fonksiyondan)
   */
  private analyzeVerbTense(word: string): 'future' | 'present' | 'past' | 'unknown' {
    const w = word.toLowerCase();
    
    if (/[ae]c[ae][kgğ]/.test(w) || /[ae]c[ae][kgğ]ı?m?/.test(w) || /[ae]c[ae][kgğ]ı?z?/.test(w)) {
      return 'future';
    }
    
    if (/iyor|mekte|makta/.test(w)) {
      return 'present';
    }
    
    if (/[dt][ıiuü][km]?$/.test(w) || /[dt][ıiuü][km]?n[ıiuü]z?$/.test(w) || /[dt][ıiuü]l[ae]r$/.test(w) || /m[ıiuü]ş/.test(w)) {
      return 'past';
    }
    
    return 'unknown';
  }

  /**
   * Olumsuzluk tespiti (mevcut fonksiyondan)
   */
  private isNegativeVerb(word: string): boolean {
    const w = word.toLowerCase();
    
    if (w === 'değil' || w.includes('değil')) return true;
    if (/m[ae]y?[ae]c[ae][kgğ]/.test(w)) return true;
    if (/m[ıiuü]yor/.test(w)) return true;
    if (/m[ae]d[ıiuü]/.test(w)) return true;
    if (/m[ae]z/.test(w) || /m[ae]m$/.test(w)) return true;
    if (/m[ae]m[ıiuü]ş/.test(w)) return true;
    if (['başarısız', 'etkisiz', 'hatalı', 'yanlış', 'sorunlu', 'imkansız', 'yetersiz'].some(neg => w.includes(neg))) {
      return true;
    }
    
    return false;
  }

  /**
   * Cache key oluşturur
   */
  private generateCacheKey(text: string): string {
    // Basit hash (geliştirilebilir)
    let hash = 0;
    const normalized = text.toLowerCase().trim();
    for (let i = 0; i < normalized.length; i++) {
      const char = normalized.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return `nlp_${Math.abs(hash)}`;
  }

  /**
   * Sonucu cache'e ekler
   */
  private cacheResult(key: string, result: TextAnalysisResult): void {
    // Cache boyutu kontrolü
    if (this.analysisCache.size >= this.MAX_CACHE_SIZE) {
      // En eski entry'yi sil (FIFO)
      const firstKey = this.analysisCache.keys().next().value;
      if (firstKey) {
        this.analysisCache.delete(firstKey);
      }
    }
    
    this.analysisCache.set(key, result);
  }

  /**
   * Boş sonuç döndürür
   */
  private getEmptyResult(): TextAnalysisResult {
    return {
      semantic: {
        hasHypothesis: false,
        hasValidation: false,
        hasProblem: false,
        hasAnalysis: false,
        hasSolution: false,
        hasDecision: false,
        hasRiskAnalysis: false,
        hasAlternative: false,
        hasConclusion: false,
        tense: 'unknown',
        isNegative: false,
        certainty: 'unknown',
        actionType: 'unknown'
      },
      keywords: [],
      entities: [],
      confidence: 0
    };
  }

  /**
   * Cache'i temizler (test ve performans için)
   */
  public clearCache(): void {
    this.analysisCache.clear();
  }

  /**
   * Cache istatistikleri
   */
  public getCacheStats(): { size: number; maxSize: number } {
    return {
      size: this.analysisCache.size,
      maxSize: this.MAX_CACHE_SIZE
    };
  }
}

