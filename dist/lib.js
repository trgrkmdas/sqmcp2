import chalk from 'chalk';
import { HypothesisValidationStrategy } from './strategies/HypothesisValidationStrategy.js';
import { ProblemAnalysisSolutionStrategy } from './strategies/ProblemAnalysisSolutionStrategy.js';
import { RiskAnalysisStrategy } from './strategies/RiskAnalysisStrategy.js';
import { AlternativeScenariosStrategy } from './strategies/AlternativeScenariosStrategy.js';
import { ConclusionSummaryStrategy } from './strategies/ConclusionSummaryStrategy.js';
import { CausalityDepthStrategy } from './strategies/depth/CausalityDepthStrategy.js';
import { AbstractionDepthStrategy } from './strategies/depth/AbstractionDepthStrategy.js';
import { PerspectiveDepthStrategy } from './strategies/depth/PerspectiveDepthStrategy.js';
import { UncertaintyDepthStrategy } from './strategies/depth/UncertaintyDepthStrategy.js';
import { TradeOffDepthStrategy } from './strategies/depth/TradeOffDepthStrategy.js';
import { NLPAnalyzer } from './strategies/NLPAnalyzer.js';
// Constants - Magic numbers ve hardcoded değerler
export const CONSTANTS = {
    // Çelişki tespiti
    MAX_THOUGHTS_TO_CHECK: 10, // Son N düşünceyi kontrol et
    MIN_COMMON_WORDS_FOR_CONTEXT: 2, // Context matching için minimum ortak kelime sayısı
    CONTEXT_WINDOW_SIZE: 30, // Sayısal çelişki için context window size
    MIN_WORD_LENGTH: 2, // Context matching için minimum kelime uzunluğu
    MIN_WORD_LENGTH_FOR_TOPIC: 3, // Topic detection için minimum kelime uzunluğu
    // Eksik bilgi tespiti
    NEAR_END_THRESHOLD: 0.8, // Düşünce sürecinin sonuna yaklaşma eşiği (%80)
    MIN_THOUGHTS_FOR_CONCLUSION: 3, // Sonuç kontrolü için minimum düşünce sayısı
    LAST_THOUGHTS_TO_CHECK: 3, // Son N düşünceyi kontrol et (eksik bilgi için)
    // Memory management
    MAX_THOUGHT_HISTORY: 1000, // Maksimum düşünce geçmişi uzunluğu
    // Context matching iyileştirmeleri
    MIN_CONTEXT_SIMILARITY_SCORE: 0.3, // Minimum context similarity score (0-1 arası)
    MIN_SIGNIFICANT_WORDS_FOR_MATCH: 3, // Anlamlı kelime sayısı için minimum eşik
    // Stop words - Context matching için kullanılan Türkçe stop words listesi
    STOP_WORDS: ['bir', 'bu', 'şu', 'o', 'ile', 'için', 'gibi', 'kadar', 'daha', 'en', 'çok', 'az', 've', 'ile', 'de', 'da', 'ki', 'mi', 'mu', 'mü'],
    // Depth analysis weighted scoring - Her dimension için ağırlık
    DEPTH_WEIGHTS: {
        Causality: 1.2, // Nedensellik en önemli (düşünce derinliği için kritik)
        Abstraction: 1.1, // Soyutlama önemli (teorik derinlik)
        Perspective: 1.0, // Perspektif standart
        Uncertainty: 0.9, // Belirsizlik biraz daha az önemli
        TradeOff: 0.8, // Ödünleşim en az önemli (ama yine de önemli)
    },
    // Caching
    ENABLE_ANALYSIS_CACHE: true, // Analiz cache'i aktif mi?
    MAX_CACHE_SIZE: 100, // Maksimum cache boyutu
};
export class SequentialThinkingServer {
    dusunceGecmisi = [];
    dallar = {};
    disableThoughtLogging;
    /**
     * Chalk'ın güvenli kullanımı için helper (test ortamında chalk çalışmayabilir)
     */
    safeChalk(color, text) {
        try {
            if (color === 'bold') {
                return typeof chalk.bold === 'function' ? chalk.bold(text) : text;
            }
            const colorFn = chalk[color];
            return typeof colorFn === 'function' ? colorFn(text) : text;
        }
        catch {
            return text; // Chalk çalışmıyorsa renksiz metin döndür
        }
    }
    // Strategy pattern: Eksik bilgi tespiti için strategy'ler
    missingInfoStrategies;
    // Strategy pattern: Depth analysis için strategy'ler
    depthAnalysisStrategies;
    // Enterprise NLP Analyzer (singleton pattern)
    nlpAnalyzer;
    // Caching: Aynı düşünce için tekrar analiz yapılmaması
    analysisCache = new Map();
    constructor() {
        this.disableThoughtLogging = (process.env.DISABLE_THOUGHT_LOGGING || "").toLowerCase() === "true";
        // Enterprise NLP Analyzer initialize et (singleton)
        this.nlpAnalyzer = NLPAnalyzer.getInstance();
        // Strategy'leri initialize et (yeni pattern eklemek için sadece buraya ekle)
        this.missingInfoStrategies = [
            new HypothesisValidationStrategy(),
            new ProblemAnalysisSolutionStrategy(),
            new RiskAnalysisStrategy(),
            new AlternativeScenariosStrategy(),
            new ConclusionSummaryStrategy(),
        ];
        // Depth analysis strategy'lerini initialize et
        this.depthAnalysisStrategies = [
            new CausalityDepthStrategy(),
            new AbstractionDepthStrategy(),
            new PerspectiveDepthStrategy(),
            new UncertaintyDepthStrategy(),
            new TradeOffDepthStrategy(),
        ];
    }
    /**
     * Düşünce geçmişini yönetir ve bellek limitini kontrol eder.
     * Limit aşıldığında en eski düşünceleri siler.
     */
    manageThoughtHistory() {
        if (this.dusunceGecmisi.length > CONSTANTS.MAX_THOUGHT_HISTORY) {
            // En eski düşünceleri sil (FIFO - First In First Out)
            const removeCount = this.dusunceGecmisi.length - CONSTANTS.MAX_THOUGHT_HISTORY;
            this.dusunceGecmisi = this.dusunceGecmisi.slice(removeCount);
            // Dalları da temizle (silinen düşüncelere referans varsa)
            for (const dalId in this.dallar) {
                this.dallar[dalId] = this.dallar[dalId].filter(t => this.dusunceGecmisi.some(main => main.dusunceNumarasi === t.dusunceNumarasi));
                // Boş dalları sil
                if (this.dallar[dalId].length === 0) {
                    delete this.dallar[dalId];
                }
            }
        }
    }
    validateThoughtData(input) {
        if (typeof input !== 'object' || input === null) {
            throw new Error('Invalid input: must be an object');
        }
        const data = input;
        if (!data.dusunce || typeof data.dusunce !== 'string') {
            throw new Error('Invalid dusunce: must be a string');
        }
        // Şema ile uyumlu: minimum 1 (index.ts'deki JSON şemasına göre)
        if (typeof data.dusunceNumarasi !== 'number' || data.dusunceNumarasi < 1) {
            throw new Error('Invalid dusunceNumarasi: must be a number >= 1');
        }
        // Şema ile uyumlu: minimum 1 (index.ts'deki JSON şemasına göre)
        if (typeof data.toplamDusunceler !== 'number' || data.toplamDusunceler < 1) {
            throw new Error('Invalid toplamDusunceler: must be a number >= 1');
        }
        if (typeof data.sonrakiDusunceGerekli !== 'boolean') {
            throw new Error('Invalid sonrakiDusunceGerekli: must be a boolean');
        }
        if (data.zamanDamgasi !== undefined && typeof data.zamanDamgasi !== 'string') {
            throw new Error('Invalid zamanDamgasi: must be a string');
        }
        // Type-safe optional field validation
        const revizyonMu = data.revizyonMu !== undefined
            ? (typeof data.revizyonMu === 'boolean' ? data.revizyonMu : undefined)
            : undefined;
        const revizeEttigiDusunce = data.revizeEttigiDusunce !== undefined
            ? (typeof data.revizeEttigiDusunce === 'number' ? data.revizeEttigiDusunce : undefined)
            : undefined;
        const dallandigiDusunce = data.dallandigiDusunce !== undefined
            ? (typeof data.dallandigiDusunce === 'number' ? data.dallandigiDusunce : undefined)
            : undefined;
        const dalKimligi = data.dalKimligi !== undefined
            ? (typeof data.dalKimligi === 'string' ? data.dalKimligi : undefined)
            : undefined;
        const dahaFazlaDusunceGerekli = data.dahaFazlaDusunceGerekli !== undefined
            ? (typeof data.dahaFazlaDusunceGerekli === 'boolean' ? data.dahaFazlaDusunceGerekli : undefined)
            : undefined;
        return {
            dusunce: data.dusunce,
            dusunceNumarasi: data.dusunceNumarasi,
            toplamDusunceler: data.toplamDusunceler,
            sonrakiDusunceGerekli: data.sonrakiDusunceGerekli,
            revizyonMu,
            revizeEttigiDusunce,
            dallandigiDusunce,
            dalKimligi,
            dahaFazlaDusunceGerekli,
            zamanDamgasi: data.zamanDamgasi,
        };
    }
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
    detectContradictions(newThought, previousThoughts, currentThoughtData) {
        const contradictions = [];
        if (previousThoughts.length === 0) {
            return contradictions;
        }
        const lowerNew = newThought.toLowerCase();
        // NLP Analizi: Yeni düşüncenin zaman ve olumsuzluk durumunu belirle
        const newWords = lowerNew.split(/\s+/).map(w => w.replace(/[.,!?;:]/g, ''));
        let newTense = 'unknown';
        let newIsNegative = false;
        for (const word of newWords) {
            const tense = this.analyzeVerbTense(word);
            if (tense !== 'unknown')
                newTense = tense;
            if (this.isNegativeVerb(word))
                newIsNegative = true;
        }
        // Zıt kelime çiftleri - Sıfatlar ve Zarflar (Fiiller NLP ile analiz edilecek)
        const negationPairs = [
            // Doğruluk/Yanlışlık
            {
                pos: ['doğru', 'kesinlikle', 'evet', 'var', 'olur', 'uygun', 'mümkün'],
                neg: ['yanlış', 'değil', 'hayır', 'yok', 'olmaz', 'uygun değil', 'imkansız']
            },
            // Başarı/Başarısızlık (Sıfatlar)
            {
                pos: ['başarılı', 'etkili', 'başarı', 'verimli'],
                neg: ['başarısız', 'etkisiz', 'başarısızlık', 'verimsiz']
            },
            // Artış/Azalış
            {
                pos: ['yüksek', 'artar', 'büyür', 'artış', 'fazla', 'çoğalır'],
                neg: ['düşük', 'azalır', 'küçülür', 'azalış', 'az']
            },
            // Olumlu/Olumsuz
            {
                pos: ['iyi', 'faydalı', 'avantaj', 'olumlu', 'uygun'],
                neg: ['kötü', 'zararlı', 'dezavantaj', 'olumsuz', 'uygunsuz']
            },
            // Hız/Yavaşlık
            {
                pos: ['hızlı', 'çabuk', 'hızla', 'süratli'],
                neg: ['yavaş', 'yavaşça', 'ağır', 'geç']
            },
            // Zaman Zarfları (Fiiller hariç)
            {
                pos: ['bugün', 'şimdi', 'şu an', 'günümüzde', 'mevcut', 'şu anda'],
                neg: ['dün', 'önce', 'geçmişte', 'eskiden', 'önceden', 'geçmiş']
            },
            {
                pos: ['yarın', 'gelecek', 'ileride', 'sonra', 'gelecekte'],
                neg: ['dün', 'geçmiş', 'önce', 'geçmişte', 'eskiden']
            },
            // Yer/Konum çelişkileri
            {
                pos: ['burada', 'bu yerde', 'bu konumda'],
                neg: ['orada', 'o yerde', 'o konumda', 'başka yerde']
            },
            {
                pos: ['içeride', 'içinde', 'dahil'],
                neg: ['dışarıda', 'dışında', 'hariç']
            },
            // Mantıksal çelişkiler
            {
                pos: ['ve', 'hem', 'aynı zamanda', 'birlikte'],
                neg: ['veya', 'ya da', 'alternatif', 'ya']
            },
            {
                pos: ['her zaman', 'daima', 'sürekli', 'hep'],
                neg: ['bazen', 'ara sıra', 'nadiren', 'hiçbir zaman', 'asla']
            }
        ];
        // Son N düşünceyi kontrol et (performans için)
        let thoughtsToCheck = previousThoughts.slice(-CONSTANTS.MAX_THOUGHTS_TO_CHECK);
        // Dallanma kontrolü
        if (currentThoughtData?.dalKimligi) {
            thoughtsToCheck = thoughtsToCheck.filter(t => t.dalKimligi === currentThoughtData.dalKimligi || !t.dalKimligi);
        }
        else {
            thoughtsToCheck = thoughtsToCheck.filter(t => !t.dalKimligi);
        }
        for (const prev of thoughtsToCheck) {
            // Revizyon yapılan düşünceleri atla
            if (prev.revizyonMu) {
                continue;
            }
            const lowerPrev = prev.dusunce.toLowerCase();
            // NLP Analizi: Önceki düşüncenin zaman ve olumsuzluk durumunu belirle
            const prevWords = lowerPrev.split(/\s+/).map(w => w.replace(/[.,!?;:]/g, ''));
            let prevTense = 'unknown';
            let prevIsNegative = false;
            for (const word of prevWords) {
                const tense = this.analyzeVerbTense(word);
                if (tense !== 'unknown')
                    prevTense = tense;
                if (this.isNegativeVerb(word))
                    prevIsNegative = true;
            }
            // 1. NLP Tabanlı Planlanan vs Gerçekleşmeyen Analizi
            // Senaryo: "Yapacağız" (Future/Present + Positive) vs "Yapmadık/Olmadı" (Past + Negative)
            const isPrevPlanned = (prevTense === 'future' || prevTense === 'present') && !prevIsNegative;
            const isNewFailed = (newTense === 'past' || newTense === 'present') && newIsNegative;
            // Senaryo: "Yaptık" (Past + Positive) vs "Yapılmadı" (Past + Negative)
            const isPrevDone = prevTense === 'past' && !prevIsNegative;
            const isNewNotDone = (newTense === 'past' || newTense === 'present') && newIsNegative;
            // Context kontrolü - NLP analizi çelişki tespit ederse, context matching'i esnet
            const hasCommonContext = this.hasCommonContext(lowerPrev, lowerNew, CONSTANTS.MIN_COMMON_WORDS_FOR_CONTEXT);
            const isSameTopic = !this.isDifferentTopic(lowerPrev, lowerNew);
            const hasGoodSimilarity = this.calculateContextSimilarity(lowerPrev, lowerNew) >= CONSTANTS.MIN_CONTEXT_SIMILARITY_SCORE;
            // NLP analizi çelişki tespit ederse, context matching'i esnet (zaman referansları farklı olsa bile)
            const hasNLPContradiction = (isPrevPlanned && isNewFailed) || (isPrevDone && isNewNotDone);
            const relaxedContextCheck = hasNLPContradiction
                ? (hasCommonContext || this.hasCommonContext(lowerPrev, lowerNew, 1)) // En az 1 ortak kelime yeterli
                : (hasCommonContext && isSameTopic && hasGoodSimilarity);
            if (relaxedContextCheck) {
                // NLP ile tespit edilen çelişki
                if (hasNLPContradiction) {
                    contradictions.push({
                        dusunceNumarasi: prev.dusunceNumarasi,
                        aciklama: `Düşünce ${prev.dusunceNumarasi}'deki durum ile mevcut durum arasında mantıksal çelişki var (NLP Analizi: ${isPrevPlanned ? 'Planlanan vs Başarısız' : 'Yapıldı vs Yapılmadı'})`,
                        tip: 'zitlik'
                    });
                    break;
                }
            }
            // 2. Kelime Bazlı Doğrudan Zıtlık Tespiti (Sıfatlar ve Zarflar)
            for (const pair of negationPairs) {
                const hasPosInPrev = pair.pos.some(w => lowerPrev.includes(w));
                const hasNegInNew = pair.neg.some(w => lowerNew.includes(w));
                const hasNegInPrev = pair.neg.some(w => lowerPrev.includes(w));
                const hasPosInNew = pair.pos.some(w => lowerNew.includes(w));
                if ((hasPosInPrev && hasNegInNew) || (hasNegInPrev && hasPosInNew)) {
                    // Context matching tekrar kontrol edilir
                    if (hasCommonContext && isSameTopic && hasGoodSimilarity) {
                        contradictions.push({
                            dusunceNumarasi: prev.dusunceNumarasi,
                            aciklama: `Düşünce ${prev.dusunceNumarasi}'deki ifadeyle zıt bir ifade tespit edildi`,
                            tip: 'zitlik'
                        });
                        break;
                    }
                }
            }
            // 3. Sayısal çelişki tespiti
            const prevNumbers = lowerPrev.match(/\d+/g) || [];
            const newNumbers = lowerNew.match(/\d+/g) || [];
            if (prevNumbers.length > 0 && newNumbers.length > 0) {
                for (const prevNum of prevNumbers) {
                    for (const newNum of newNumbers) {
                        if (prevNum !== newNum) {
                            const prevContext = this.extractContext(lowerPrev, prevNum, CONSTANTS.CONTEXT_WINDOW_SIZE);
                            const newContext = this.extractContext(lowerNew, newNum, CONSTANTS.CONTEXT_WINDOW_SIZE);
                            if (this.hasCommonContext(prevContext, newContext, 0)) {
                                const commonWords = ['sayı', 'adet', 'miktar', 'oran', 'yüzde', 'kez', 'defa', 'tane', 'numara'];
                                const hasCommonContextWord = commonWords.some(w => prevContext.includes(w) && newContext.includes(w));
                                if (hasCommonContextWord) {
                                    contradictions.push({
                                        dusunceNumarasi: prev.dusunceNumarasi,
                                        aciklama: `Düşünce ${prev.dusunceNumarasi}'deki sayısal değer (${prevNum}) ile çelişki var (yeni değer: ${newNum})`,
                                        tip: 'tutarsizlik'
                                    });
                                    break;
                                }
                            }
                        }
                    }
                }
            }
        }
        return contradictions;
    }
    /**
     * İki metin arasında ortak context olup olmadığını kontrol eder.
     * False positive'leri azaltmak için kullanılır.
     */
    /**
     * İki metin arasındaki context similarity'yi hesaplar (0-1 arası).
     * False positive'leri azaltmak için kullanılır.
     */
    calculateContextSimilarity(text1, text2) {
        const words1 = text1.split(/\s+/).filter(w => w.length > CONSTANTS.MIN_WORD_LENGTH);
        const words2 = text2.split(/\s+/).filter(w => w.length > CONSTANTS.MIN_WORD_LENGTH);
        if (words1.length === 0 || words2.length === 0) {
            return 0;
        }
        // Stop words'ü CONSTANTS'tan al (kod tekrarını önle)
        const stopWords = CONSTANTS.STOP_WORDS;
        const significantWords1 = words1.filter(w => {
            const clean = w.replace(/[.,!?;:]/g, '');
            return clean.length > CONSTANTS.MIN_WORD_LENGTH && !stopWords.includes(clean);
        });
        const significantWords2 = words2.filter(w => {
            const clean = w.replace(/[.,!?;:]/g, '');
            return clean.length > CONSTANTS.MIN_WORD_LENGTH && !stopWords.includes(clean);
        });
        if (significantWords1.length === 0 || significantWords2.length === 0) {
            return 0;
        }
        // Ortak kelimeleri bul
        const commonWords = significantWords1.filter(w1 => {
            const clean1 = w1.replace(/[.,!?;:]/g, '');
            return significantWords2.some(w2 => {
                const clean2 = w2.replace(/[.,!?;:]/g, '');
                return clean1 === clean2;
            });
        });
        // Jaccard similarity: |A ∩ B| / |A ∪ B|
        const unionSize = new Set([...significantWords1, ...significantWords2]).size;
        const intersectionSize = commonWords.length;
        if (unionSize === 0) {
            return 0;
        }
        return intersectionSize / unionSize;
    }
    hasCommonContext(text1, text2, minCommonWords) {
        // Basit kelime eşleştirme
        // Minimum kelime uzunluğundan uzun kelimeleri al
        const words1 = text1.split(/\s+/).filter(w => w.length > CONSTANTS.MIN_WORD_LENGTH);
        const words2 = text2.split(/\s+/).filter(w => w.length > CONSTANTS.MIN_WORD_LENGTH);
        // Ortak kelimeleri bul (stop words hariç)
        // Stop words'ü CONSTANTS'tan al (kod tekrarını önle)
        const stopWords = CONSTANTS.STOP_WORDS;
        const commonWords = words1.filter(w => {
            const cleanWord = w.replace(/[.,!?;:]/g, ''); // Noktalama işaretlerini temizle
            return words2.some(w2 => {
                const cleanWord2 = w2.replace(/[.,!?;:]/g, '');
                return cleanWord === cleanWord2 && !stopWords.includes(cleanWord);
            });
        });
        // En az minCommonWords ortak kelime varsa aynı konudan bahsediliyor kabul et
        // Eğer minCommonWords 0 ise, en az 1 ortak kelime iste
        const threshold = minCommonWords > 0 ? minCommonWords : 1;
        return commonWords.length >= threshold;
    }
    /**
     * İki metnin farklı konulardan bahsedip bahsetmediğini kontrol eder.
     * False positive'leri azaltmak için kullanılır.
     */
    isDifferentTopic(text1, text2) {
        // Farklı konu göstergeleri
        const topicIndicators = [
            // Farklı isimler/özellikler (A vs B, X vs Y)
            {
                pattern: /\b([a-z])\s+(yaklaşımı|yöntemi|çözümü|sistemi)\b/gi,
                check: (t1, t2) => {
                    const match1 = t1.match(/\b([a-z])\s+(yaklaşımı|yöntemi|çözümü|sistemi)\b/gi);
                    const match2 = t2.match(/\b([a-z])\s+(yaklaşımı|yöntemi|çözümü|sistemi)\b/gi);
                    if (match1 && match2) {
                        const letter1 = match1[0]?.charAt(0).toLowerCase();
                        const letter2 = match2[0]?.charAt(0).toLowerCase();
                        // Farklı harfler varsa (A vs B) farklı konu olabilir
                        if (letter1 && letter2 && letter1 !== letter2) {
                            // Ama aynı kelime de varsa (yaklaşımı) aynı konu olabilir
                            // Bu durumda context matching'e güven
                            return false; // Context matching'e bırak
                        }
                    }
                    return false;
                }
            },
            // Farklı zaman referansları
            {
                pattern: /\b(bugün|dün|yarın|şimdi|önce|sonra)\b/gi,
                check: (t1, t2) => {
                    const timeWords = ['bugün', 'dün', 'yarın', 'şimdi', 'önce', 'sonra', 'geçmiş', 'gelecek'];
                    const hasTime1 = timeWords.some(w => t1.includes(w));
                    const hasTime2 = timeWords.some(w => t2.includes(w));
                    // Her ikisinde de zaman kelimesi varsa ve farklıysa farklı konu olabilir
                    if (hasTime1 && hasTime2) {
                        const time1 = timeWords.find(w => t1.includes(w));
                        const time2 = timeWords.find(w => t2.includes(w));
                        if (time1 && time2 && time1 !== time2) {
                            // Ama aynı konudan bahsediyorsa (örn: "bugün yap" vs "dün yap") aynı konu
                            // Bu durumda context matching'e güven
                            return false;
                        }
                    }
                    return false;
                }
            }
        ];
        // Basit kontrol: Eğer metinler çok kısa ve ortak kelime yoksa farklı konu olabilir
        const words1 = text1.split(/\s+/).filter(w => w.length > CONSTANTS.MIN_WORD_LENGTH_FOR_TOPIC);
        const words2 = text2.split(/\s+/).filter(w => w.length > CONSTANTS.MIN_WORD_LENGTH_FOR_TOPIC);
        const commonWords = words1.filter(w => words2.includes(w));
        // Çok az ortak kelime varsa ve metinler kısaysa farklı konu olabilir
        if (commonWords.length === 0 && words1.length < 5 && words2.length < 5) {
            return true;
        }
        return false;
    }
    /**
     * Bir sayının etrafındaki context'i çıkarır.
     */
    extractContext(text, searchTerm, windowSize) {
        const index = text.indexOf(searchTerm);
        if (index === -1) {
            return text;
        }
        const start = Math.max(0, index - windowSize);
        const end = Math.min(text.length, index + searchTerm.length + windowSize);
        return text.substring(start, end);
    }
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
    detectMissingInformation(thoughtHistory, currentThoughtData) {
        const missing = [];
        if (thoughtHistory.length === 0) {
            return missing;
        }
        // DALLANMA KONTROLÜ - YENİ
        // Çelişki tespitindeki yaklaşımla tutarlı
        let thoughtsToAnalyze = thoughtHistory;
        if (currentThoughtData?.dalKimligi) {
            // Mevcut düşünce bir dal içindeyse
            // Ana dal + mevcut dal düşüncelerini analiz et
            thoughtsToAnalyze = thoughtHistory.filter(t => !t.dalKimligi || // Ana dal düşünceleri
                t.dalKimligi === currentThoughtData.dalKimligi // Aynı dal düşünceleri
            );
        }
        else {
            // Ana dal içindeyse, sadece ana dal düşüncelerini analiz et
            thoughtsToAnalyze = thoughtHistory.filter(t => !t.dalKimligi);
        }
        // STRATEGY PATTERN: Tüm strategy'leri çalıştır
        // Context helper'ı strategy'lere geç (hasCommonContext için)
        const contextHelper = {
            hasCommonContext: (text1, text2, minCommonWords) => this.hasCommonContext(text1, text2, minCommonWords)
        };
        // Her strategy'yi çalıştır ve sonuçları topla
        // ENTERPRISE: NLP Analyzer'ı stratejilere geç (NLP tabanlı analiz için)
        for (const strategy of this.missingInfoStrategies) {
            const strategyResults = strategy.detect(thoughtsToAnalyze, thoughtHistory, currentThoughtData, contextHelper, this.nlpAnalyzer // NLP Analyzer'ı geç
            );
            missing.push(...strategyResults);
        }
        // BACKWARD COMPATIBILITY: Eski mantık kaldırıldı, Strategy pattern kullanılıyor
        // Eğer bir sorun olursa, aşağıdaki eski kodu geri ekleyebiliriz
        // Şimdilik Strategy pattern kullanıyoruz çünkü aynı mantığı implement ediyor
        return missing;
    }
    /**
     * Düşünce derinliğini analiz eder (multi-dimensional scoring)
     * Proactive prompting için derinleştirici sorular oluşturur
     * Context-aware filtering: Önceki düşüncelerde ele alınan konular için soru eklemez
     */
    analyzeDepth(thought, thoughtHistory) {
        // Önceki düşünceleri analiz et (context-aware filtering için)
        const previousThoughts = thoughtHistory.slice(0, -1); // Mevcut düşünce hariç
        const previousThoughtsText = previousThoughts.map(t => t.dusunce.toLowerCase()).join(' ');
        const scores = {};
        let cachedScores = null;
        // Caching: Aynı düşünce için tekrar skor hesaplaması yapılmaması
        // NOT: Derinleştirici sorular cache'lenmez çünkü context-aware filtering'e bağlı
        if (CONSTANTS.ENABLE_ANALYSIS_CACHE) {
            const cacheKey = this.generateCacheKey(thought);
            const cached = this.analysisCache.get(cacheKey);
            // Cache'de varsa ve hala geçerliyse (5 dakika içinde) skorları kullan
            if (cached && (Date.now() - cached.timestamp) < 5 * 60 * 1000) {
                cachedScores = cached.scores;
            }
        }
        const derinlestiriciSorular = [];
        // Her depth strategy'yi çalıştır
        for (const strategy of this.depthAnalysisStrategies) {
            // Cache'den skor varsa kullan, yoksa hesapla
            let score;
            if (cachedScores && cachedScores[strategy.name] !== undefined) {
                score = cachedScores[strategy.name];
            }
            else {
                score = strategy.analyze(thought, thoughtHistory);
            }
            scores[strategy.name] = score;
            // Eğer skor düşükse, derinleştirici soru ekle
            // NOT: Derinleştirici sorular her zaman yeniden hesaplanır (context-aware filtering için)
            const question = strategy.getPromptingQuestion(score);
            if (question) {
                // Context-aware filtering: Önceki düşüncelerde bu konu ele alındı mı?
                const shouldInclude = this.shouldIncludePromptingQuestion(strategy.name, previousThoughtsText, thought.dusunce.toLowerCase());
                if (shouldInclude) {
                    derinlestiriciSorular.push(question);
                }
            }
        }
        // Toplam skor: weighted average (her dimension için farklı ağırlık)
        let weightedSum = 0;
        let totalWeight = 0;
        for (const [dimension, score] of Object.entries(scores)) {
            // Type-safe weight lookup with proper type checking
            const dimensionKey = dimension;
            const weight = CONSTANTS.DEPTH_WEIGHTS[dimensionKey] ?? 1.0;
            weightedSum += score * weight;
            totalWeight += weight;
        }
        const toplamSkor = totalWeight > 0 ? weightedSum / totalWeight : 0;
        // Seviye belirleme
        let seviye;
        if (toplamSkor < 30) {
            seviye = 'yuzeyel';
        }
        else if (toplamSkor < 60) {
            seviye = 'orta';
        }
        else {
            seviye = 'derin';
        }
        const result = {
            scores,
            toplamSkor: Math.round(toplamSkor),
            seviye,
            derinlestiriciSorular
        };
        // Cache'e kaydet (sadece skorlar, derinleştirici sorular cache'lenmez)
        if (CONSTANTS.ENABLE_ANALYSIS_CACHE && !cachedScores) {
            const cacheKey = this.generateCacheKey(thought);
            // Cache boyutunu kontrol et
            if (this.analysisCache.size >= CONSTANTS.MAX_CACHE_SIZE) {
                // En eski entry'yi sil (FIFO)
                const firstKey = this.analysisCache.keys().next().value;
                if (firstKey) {
                    this.analysisCache.delete(firstKey);
                }
            }
            // Sadece skorları cache'le (derinleştirici sorular context-aware filtering'e bağlı)
            this.analysisCache.set(cacheKey, {
                scores: { ...scores }, // Deep copy
                toplamSkor: result.toplamSkor,
                seviye: result.seviye,
                derinlestiriciSorular: [], // Cache'lenmez
                timestamp: Date.now()
            });
        }
        return result;
    }
    /**
     * Cache key oluşturur (düşünce metninin hash'i)
     */
    generateCacheKey(thought) {
        // Basit hash: düşünce metninin normalize edilmiş hali
        const normalized = thought.dusunce.toLowerCase().trim();
        // Basit hash fonksiyonu (daha iyi bir hash kütüphanesi kullanılabilir)
        let hash = 0;
        for (let i = 0; i < normalized.length; i++) {
            const char = normalized.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        return `depth_${Math.abs(hash)}`;
    }
    /**
     * Context-aware filtering: Önceki düşüncelerde bu konu ele alındı mı kontrol eder
     * Eğer ele alındıysa, derinleştirici soru eklemez (gereksiz tekrar önlenir)
     * ENTERPRISE ÇÖZÜM: Yüzeysel kelime kullanımı ile derin analiz arasında ayrım yapar
     */
    shouldIncludePromptingQuestion(strategyName, previousThoughtsText, currentThoughtText) {
        // Her strategy için DERİN ANALİZ gerektiren kelimeler (yüzeysel kullanımı filtrele)
        // NOT: Basit soru kalıpları ("neden?", "nasıl?") burada değil, aşağıda filtrelenir
        const deepAnalysisKeywords = {
            'Causality': [
                // Derin nedensellik analizi gerektiren ifadeler
                'neden-sonuç', 'neden sonuç', 'sebep-sonuç', 'sebep sonuç', 'nedensellik', 'nedensel ilişki',
                'neden-sonuç ilişkisi', 'sebep-sonuç ilişkisi', 'neden-sonuç analizi', 'sebep-sonuç analizi',
                'dolayısıyla', 'bu yüzden', 'sonucunda', 'etkisi', 'etkileri', 'sebebi', 'sebepleri',
                'neden olur', 'neden oluyor', 'neden olmuş', 'neden olacak', 'neden olması',
                'neden-sonuç bağlantısı', 'nedensel bağlantı', 'nedensel analiz'
            ],
            'Abstraction': [
                // Derin soyutlama analizi gerektiren ifadeler
                'kavramsal analiz', 'soyutlama seviyesi', 'soyut kavram', 'somut örnek', 'teorik çerçeve',
                'kavramsal çerçeve', 'soyut düşünce', 'somutlaştırma', 'soyutlama', 'teorik analiz',
                'uygulamalı analiz', 'kavramsal yaklaşım', 'soyut yaklaşım'
            ],
            'Perspective': [
                // Derin perspektif analizi gerektiren ifadeler
                'alternatif perspektif', 'farklı perspektif', 'karşıt görüş', 'alternatif yaklaşım',
                'farklı yaklaşım', 'başka açıdan', 'diğer yandan', 'alternatif senaryo', 'farklı bakış açısı',
                'karşı görüş', 'alternatif görüş', 'farklı görüş', 'perspektif çeşitliliği'
            ],
            'Uncertainty': [
                // Derin belirsizlik analizi gerektiren ifadeler
                'belirsizlik analizi', 'risk analizi', 'olasılık analizi', 'ihtimal analizi',
                'belirsizlik değerlendirmesi', 'risk değerlendirmesi', 'olasılık değerlendirmesi',
                'belirsizlik yönetimi', 'risk yönetimi', 'olasılık hesaplama'
            ],
            'TradeOff': [
                // Derin ödünleşim analizi gerektiren ifadeler
                'ödünleşim analizi', 'trade-off analizi', 'maliyet-fayda analizi', 'avantaj-dezavantaj analizi',
                'artı-eksi analizi', 'olumlu-olumsuz analizi', 'maliyet-fayda değerlendirmesi',
                'avantaj-dezavantaj değerlendirmesi', 'ödünleşim değerlendirmesi'
            ]
        };
        // Basit soru kalıpları (yüzeysel kullanım - derin analiz gerektirmez)
        const shallowQuestionPatterns = {
            'Causality': [
                /\bneden\s*\?/i, // "neden?"
                /\bneden\s+böyle\s*\?/i, // "neden böyle?"
                /\bneden\s+bu\s*\?/i, // "neden bu?"
                /\bneden\s+oldu\s*\?/i, // "neden oldu?"
                /\bneden\s+olur\s*\?/i, // "neden olur?"
            ],
            'Abstraction': [
                /\bne\s*\?/i, // "ne?"
                /\bne\s+demek\s*\?/i, // "ne demek?"
                /\bne\s+anlama\s+gelir\s*\?/i, // "ne anlama gelir?"
            ],
            'Perspective': [
                /\bnasıl\s*\?/i, // "nasıl?"
                /\bnasıl\s+olur\s*\?/i, // "nasıl olur?"
                /\bnasıl\s+yapılır\s*\?/i, // "nasıl yapılır?"
            ],
            'Uncertainty': [
                /\bolabilir\s+mi\s*\?/i, // "olabilir mi?"
                /\bmuhtemelen\s+mi\s*\?/i, // "muhtemelen mi?"
            ],
            'TradeOff': [
                /\bartı\s+var\s+mı\s*\?/i, // "artı var mı?"
                /\bdezavantaj\s+var\s+mı\s*\?/i, // "dezavantaj var mı?"
            ]
        };
        const deepKeywords = deepAnalysisKeywords[strategyName];
        const shallowPatterns = shallowQuestionPatterns[strategyName] || [];
        if (!deepKeywords) {
            return true; // Bilinmeyen strategy için varsayılan olarak ekle
        }
        // Önceki düşüncelerde veya mevcut düşüncede bu kelimelerden biri var mı?
        const allText = previousThoughtsText + ' ' + currentThoughtText;
        // 1. Basit soru kalıplarını kontrol et (yüzeysel kullanım - derin analiz gerektirmez)
        const hasShallowQuestion = shallowPatterns.some(pattern => pattern.test(allText));
        if (hasShallowQuestion) {
            // Basit soru varsa, derin analiz yapılmamış demektir - soru ekle
            return true;
        }
        // 2. Derin analiz gerektiren kelimeleri kontrol et
        const hasDeepKeyword = deepKeywords.some(keyword => {
            // Tam kelime eşleşmesi (kelime sınırları ile)
            const wordBoundaryRegex = new RegExp(`\\b${this.escapeRegex(keyword)}\\b`, 'i');
            if (wordBoundaryRegex.test(allText)) {
                // Kelime bulundu, şimdi context kontrolü yap (yeterli context var mı?)
                return this.hasSufficientContextForDeepAnalysis(allText, keyword);
            }
            // Çok kelimeli ifadeler için (örn: "neden-sonuç", "başka açıdan")
            if (keyword.includes(' ') || keyword.includes('-')) {
                if (allText.includes(keyword)) {
                    return this.hasSufficientContextForDeepAnalysis(allText, keyword);
                }
            }
            return false;
        });
        // Eğer derin analiz gerektiren keyword varsa VE yeterli context varsa,
        // bu konu zaten ele alınmış demektir - soru ekleme
        return !hasDeepKeyword;
    }
    /**
     * Derin analiz için yeterli context olup olmadığını kontrol eder
     * Sadece kelime geçmesi yeterli değil, etrafında yeterli analiz içeriği olmalı
     */
    hasSufficientContextForDeepAnalysis(text, keyword) {
        // Keyword'ün etrafındaki context'i al (öncesi ve sonrası)
        const keywordIndex = text.toLowerCase().indexOf(keyword.toLowerCase());
        if (keywordIndex === -1) {
            return false;
        }
        // Keyword'ün etrafında minimum 30 karakter context al
        const contextStart = Math.max(0, keywordIndex - 30);
        const contextEnd = Math.min(text.length, keywordIndex + keyword.length + 30);
        const context = text.substring(contextStart, contextEnd);
        // Context içinde analiz gerektiren kelimeler var mı?
        const analysisIndicators = [
            'analiz', 'değerlendirme', 'inceleme', 'açıklama', 'detay', 'detaylı',
            'neden', 'sebep', 'sonuç', 'etki', 'ilişki', 'bağlantı', 'bağlam',
            'çünkü', 'dolayısıyla', 'bu yüzden', 'sonucunda', 'nedeniyle'
        ];
        // Context içinde en az 2 analiz göstergesi var mı?
        const indicatorCount = analysisIndicators.filter(indicator => context.toLowerCase().includes(indicator)).length;
        // Eğer keyword çok kelimeli bir ifade ise (örn: "neden-sonuç analizi"),
        // zaten derin analiz gerektiriyor demektir
        if (keyword.includes(' ') || keyword.includes('-')) {
            return indicatorCount >= 1; // Çok kelimeli ifadeler için daha düşük eşik
        }
        // Tek kelimelik keyword'ler için daha yüksek eşik (yüzeysel kullanımı filtrele)
        return indicatorCount >= 2;
    }
    /**
     * Regex özel karakterlerini escape eder
     */
    escapeRegex(str) {
        return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }
    formatThought(thoughtData) {
        const { dusunceNumarasi, toplamDusunceler, dusunce, revizyonMu, revizeEttigiDusunce, dallandigiDusunce, dalKimligi } = thoughtData;
        let prefix = '';
        let context = '';
        if (revizyonMu) {
            prefix = chalk.yellow('🔄 Revision');
            context = ` (revising thought ${revizeEttigiDusunce})`;
        }
        else if (dallandigiDusunce) {
            prefix = chalk.green('🌿 Branch');
            context = ` (from thought ${dallandigiDusunce}, ID: ${dalKimligi})`;
        }
        else {
            prefix = chalk.blue('💭 Thought');
            context = '';
        }
        // Daha kompakt format - maksimum genişlik sınırı
        const maxWidth = 120; // Terminal genişliği için makul bir limit
        const header = `${prefix} ${dusunceNumarasi}/${toplamDusunceler}${context}`;
        // Düşünce metnini sınırla (çok uzunsa kısalt)
        let thoughtText = dusunce;
        if (thoughtText.length > maxWidth - 10) {
            thoughtText = thoughtText.substring(0, maxWidth - 13) + '...';
        }
        const border = '─'.repeat(Math.min(Math.max(header.length, thoughtText.length) + 4, maxWidth));
        return `
┌${border}┐
│ ${header.padEnd(border.length - 2)} │
├${border}┤
│ ${thoughtText.padEnd(border.length - 2)} │
└${border}┘`;
    }
    /**
     * Analiz sonuçlarını formatlar ve log için hazırlar.
     */
    formatAnalysisResults(contradictions, missingInfo, otomatikAksiyon, depthAnalysis) {
        const maxWidth = 120;
        const parts = [];
        // Çelişkiler
        if (contradictions.length > 0) {
            parts.push(chalk.red(`⚠️ ÇELİŞKİLER TESPİT EDİLDİ (${contradictions.length} adet):`));
            contradictions.forEach((c, i) => {
                const text = `${i + 1}. Düşünce #${c.dusunceNumarasi}: ${c.aciklama}`;
                const truncated = text.length > maxWidth - 4 ? text.substring(0, maxWidth - 7) + '...' : text;
                parts.push(`   ${truncated}`);
            });
        }
        // Eksik bilgiler
        if (missingInfo.length > 0) {
            parts.push(chalk.yellow(`⚠️ EKSİK BİLGİLER TESPİT EDİLDİ (${missingInfo.length} adet):`));
            missingInfo.forEach((info, i) => {
                const text = `${i + 1}. ${info}`;
                const truncated = text.length > maxWidth - 4 ? text.substring(0, maxWidth - 7) + '...' : text;
                parts.push(`   ${truncated}`);
            });
        }
        // Depth analysis (derinlik analizi)
        if (depthAnalysis && (depthAnalysis.seviye !== 'derin' || depthAnalysis.derinlestiriciSorular.length > 0)) {
            parts.push(chalk.blue(`📊 DERİNLİK ANALİZİ:`));
            parts.push(`   Seviye: ${depthAnalysis.seviye} (Toplam Skor: ${depthAnalysis.toplamSkor}/100)`);
            parts.push(`   Causality: ${depthAnalysis.scores.Causality}, Abstraction: ${depthAnalysis.scores.Abstraction}, Perspective: ${depthAnalysis.scores.Perspective}`);
            parts.push(`   Uncertainty: ${depthAnalysis.scores.Uncertainty}, Trade-off: ${depthAnalysis.scores.TradeOff}`);
            // Derinleştirici sorular
            if (depthAnalysis.derinlestiriciSorular.length > 0) {
                parts.push(chalk.blue(`💡 DERİNLEŞTİRİCİ SORULAR (${depthAnalysis.derinlestiriciSorular.length} adet):`));
                depthAnalysis.derinlestiriciSorular.forEach((soru, i) => {
                    const text = `${i + 1}. ${soru}`;
                    const truncated = text.length > maxWidth - 4 ? text.substring(0, maxWidth - 7) + '...' : text;
                    parts.push(`   ${truncated}`);
                });
            }
        }
        // Otomatik aksiyon
        if (otomatikAksiyon.gerekli || otomatikAksiyon.oncekiDusuncelerdeSorunVarMi) {
            parts.push(chalk.blue(`🔄 OTOMATİK AKSİYON:`));
            if (otomatikAksiyon.detaylar.length > 0) {
                otomatikAksiyon.detaylar.forEach((detay, i) => {
                    const text = `${i + 1}. ${detay}`;
                    const truncated = text.length > maxWidth - 4 ? text.substring(0, maxWidth - 7) + '...' : text;
                    parts.push(`   ${truncated}`);
                });
            }
            parts.push(chalk.blue(`   → sonrakiDusunceGerekli: true (zorunlu)`));
        }
        if (parts.length === 0) {
            return null;
        }
        const border = '─'.repeat(Math.min(maxWidth, 120));
        const header = this.safeChalk('bold', '📊 Analiz Sonuçları');
        // Her satırı border içine al, renk kodlarını göz ardı et
        const formattedParts = parts.map(p => {
            // Chalk renk kodlarını temizleyerek gerçek uzunluğu hesapla
            const cleanText = p.replace(/\u001b\[[0-9;]*m/g, '');
            let displayText = p;
            // Eğer metin çok uzunsa kısalt
            if (cleanText.length > border.length - 4) {
                // Renk kodlarını koruyarak kısalt
                const maxLen = border.length - 7;
                // Basit yaklaşım: renk kodlarını koru ama metni kısalt
                displayText = cleanText.substring(0, maxLen) + '...';
            }
            // Padding hesapla (renk kodlarını göz ardı et)
            const cleanDisplay = displayText.replace(/\u001b\[[0-9;]*m/g, '');
            const padding = Math.max(0, border.length - 2 - cleanDisplay.length);
            return `│ ${displayText}${' '.repeat(padding)} │`;
        });
        return `
┌${border}┐
│ ${header.padEnd(border.length - 2)} │
├${border}┤
${formattedParts.join('\n')}
└${border}┘`;
    }
    /**
     * İngilizce parametreleri Türkçe'ye map eder (backward compatibility).
     */
    mapInputParameters(input) {
        if (typeof input !== 'object' || input === null) {
            return {};
        }
        const data = input;
        const mappedInput = {};
        // Map English to Turkish
        if (data.thought !== undefined)
            mappedInput.dusunce = data.thought;
        if (data.nextThoughtNeeded !== undefined)
            mappedInput.sonrakiDusunceGerekli = data.nextThoughtNeeded;
        if (data.thoughtNumber !== undefined)
            mappedInput.dusunceNumarasi = data.thoughtNumber;
        if (data.totalThoughts !== undefined)
            mappedInput.toplamDusunceler = data.totalThoughts;
        if (data.isRevision !== undefined)
            mappedInput.revizyonMu = data.isRevision;
        if (data.revisesThought !== undefined)
            mappedInput.revizeEttigiDusunce = data.revisesThought;
        if (data.branchFromThought !== undefined)
            mappedInput.dallandigiDusunce = data.branchFromThought;
        if (data.branchId !== undefined)
            mappedInput.dalKimligi = data.branchId;
        if (data.needsMoreThoughts !== undefined)
            mappedInput.dahaFazlaDusunceGerekli = data.needsMoreThoughts;
        if (data.timestamp !== undefined)
            mappedInput.zamanDamgasi = data.timestamp;
        // Also support Turkish names directly (backward compatibility)
        if (data.dusunce !== undefined)
            mappedInput.dusunce = data.dusunce;
        if (data.sonrakiDusunceGerekli !== undefined)
            mappedInput.sonrakiDusunceGerekli = data.sonrakiDusunceGerekli;
        if (data.dusunceNumarasi !== undefined)
            mappedInput.dusunceNumarasi = data.dusunceNumarasi;
        if (data.toplamDusunceler !== undefined)
            mappedInput.toplamDusunceler = data.toplamDusunceler;
        if (data.revizyonMu !== undefined)
            mappedInput.revizyonMu = data.revizyonMu;
        if (data.revizeEttigiDusunce !== undefined)
            mappedInput.revizeEttigiDusunce = data.revizeEttigiDusunce;
        if (data.dallandigiDusunce !== undefined)
            mappedInput.dallandigiDusunce = data.dallandigiDusunce;
        if (data.dalKimligi !== undefined)
            mappedInput.dalKimligi = data.dalKimligi;
        if (data.dahaFazlaDusunceGerekli !== undefined)
            mappedInput.dahaFazlaDusunceGerekli = data.dahaFazlaDusunceGerekli;
        if (data.zamanDamgasi !== undefined)
            mappedInput.zamanDamgasi = data.zamanDamgasi;
        return mappedInput;
    }
    /**
     * Düşünce verisini hazırlar ve normalize eder.
     */
    prepareThoughtData(mappedInput) {
        const validatedInput = this.validateThoughtData(mappedInput);
        // Toplam düşünce sayısını düzelt
        if (validatedInput.dusunceNumarasi > validatedInput.toplamDusunceler) {
            validatedInput.toplamDusunceler = validatedInput.dusunceNumarasi;
        }
        // Otomatik timestamp ekle
        if (!validatedInput.zamanDamgasi) {
            validatedInput.zamanDamgasi = new Date().toISOString();
        }
        return validatedInput;
    }
    /**
     * Düşünceyi geçmişe ekler ve dallanma yönetimini yapar.
     */
    addThoughtToHistory(validatedInput) {
        this.dusunceGecmisi.push(validatedInput);
        if (validatedInput.dallandigiDusunce && validatedInput.dalKimligi) {
            if (!this.dallar[validatedInput.dalKimligi]) {
                this.dallar[validatedInput.dalKimligi] = [];
            }
            this.dallar[validatedInput.dalKimligi].push(validatedInput);
        }
        // Memory management: Düşünce geçmişi limitini kontrol et
        this.manageThoughtHistory();
    }
    /**
     * Çelişki tespiti için önceki düşünceleri hazırlar.
     */
    preparePreviousThoughtsForContradictionCheck(validatedInput) {
        let previousThoughts = this.dusunceGecmisi.slice(0, -1);
        // Eğer yeni düşünce bir revizyon ise, revize ettiği düşünceyi çelişki kontrolünden çıkar
        if (validatedInput.revizyonMu && validatedInput.revizeEttigiDusunce) {
            previousThoughts = previousThoughts.filter(t => t.dusunceNumarasi !== validatedInput.revizeEttigiDusunce);
        }
        return previousThoughts;
    }
    /**
     * Akıllı pencereleme: Önemli pattern'ler (hipotez, problem, karar vb.) geçmişte varsa,
     * o noktadan itibaren tüm geçmişi kullanır. Aksi halde son N düşünceyi kullanır.
     * Bu, stratejilerin geçmişteki önemli bilgilere erişmesini sağlar.
     */
    getSmartHistoryWindow(thoughtHistory, currentThoughtData) {
        if (thoughtHistory.length === 0) {
            return thoughtHistory;
        }
        // Önemli pattern'ler (hipotez, problem, karar, çözüm vb.)
        // Bu pattern'ler geçmişte varsa, o noktadan itibaren tüm geçmişi kullan
        const importantPatterns = [
            'hipotez', 'varsayım', 'sanırım', 'muhtemelen', 'tahmin', 'farz edelim',
            'problem', 'sorun', 'zorluk', 'engel', 'sıkıntı',
            'karar', 'seçim', 'tercih', 'karar verdim', 'seçtim',
            'çözüm', 'çözmek', 'çözdüm', 'hall ettim', 'düzelttim'
        ];
        // Dallanma kontrolü: Eğer mevcut düşünce bir dal içindeyse, sadece ilgili düşünceleri kontrol et
        let thoughtsToCheck = thoughtHistory;
        if (currentThoughtData?.dalKimligi) {
            thoughtsToCheck = thoughtHistory.filter(t => !t.dalKimligi || t.dalKimligi === currentThoughtData.dalKimligi);
        }
        else {
            thoughtsToCheck = thoughtHistory.filter(t => !t.dalKimligi);
        }
        // Önemli pattern'leri geçmişte ara (en eski pattern'den başla)
        let earliestImportantIndex = -1;
        for (let i = 0; i < thoughtsToCheck.length; i++) {
            const thoughtText = thoughtsToCheck[i].dusunce.toLowerCase();
            const hasImportantPattern = importantPatterns.some(pattern => thoughtText.includes(pattern));
            if (hasImportantPattern) {
                earliestImportantIndex = i;
                break; // İlk önemli pattern'i bulduk, o noktadan itibaren tüm geçmişi kullan
            }
        }
        // Eğer önemli pattern bulunduysa, o noktadan itibaren tüm geçmişi kullan
        if (earliestImportantIndex >= 0) {
            return thoughtsToCheck.slice(earliestImportantIndex);
        }
        // Aksi halde son N düşünceyi kullan (performans için)
        return thoughtsToCheck.slice(-CONSTANTS.LAST_THOUGHTS_TO_CHECK);
    }
    /**
     * Otomatik aksiyon gereksinimlerini belirler.
     */
    determineAutomaticActions(contradictions, missingInfo, validatedInput, depthAnalysis) {
        let otomatikAksiyonGerekli = false;
        let otomatikAksiyonDetaylari = [];
        let oncekiDusuncelerdeSorunVarMi = false;
        // Çelişki tespit edildiğinde otomatik revizyon önerisi
        if (contradictions.length > 0) {
            otomatikAksiyonGerekli = true;
            const enYakinCeliski = contradictions[0];
            otomatikAksiyonDetaylari.push(`🔄 ÇELİŞKİ TESPİT EDİLDİ: Düşünce ${enYakinCeliski.dusunceNumarasi} ile çelişki var. ` +
                `Lütfen revizyon yapın (revizyonMu: true, revizeEttigiDusunce: ${enYakinCeliski.dusunceNumarasi})`);
        }
        // Eksik bilgi tespit edildiğinde zorunlu devam
        if (missingInfo.length > 0) {
            otomatikAksiyonGerekli = true;
            otomatikAksiyonDetaylari.push(`⚠️ EKSİK BİLGİ TESPİT EDİLDİ: ${missingInfo.length} eksiklik var. ` +
                `Lütfen eksiklikleri tamamlayın (sonrakiDusunceGerekli: true zorunlu)`);
        }
        // Derinleştirici sorular varsa zorunlu devam (düşünce derinliğini artırmak için)
        if (depthAnalysis && depthAnalysis.derinlestiriciSorular.length > 0 && depthAnalysis.seviye !== 'derin') {
            otomatikAksiyonGerekli = true;
            otomatikAksiyonDetaylari.push(`💡 DERİNLEŞTİRİCİ SORULAR TESPİT EDİLDİ: ${depthAnalysis.derinlestiriciSorular.length} adet derinleştirici soru var. ` +
                `Lütfen analiz.derinlestiriciSorular'daki soruları dikkate alın ve bir sonraki düşüncede bu konuları ele alın (sonrakiDusunceGerekli: true zorunlu)`);
        }
        // Önceki düşüncelerde çözülmemiş çelişki/eksik bilgi var mı kontrol et
        if (this.dusunceGecmisi.length > 1) {
            const oncekiDusunceler = this.dusunceGecmisi.slice(0, -1);
            const sonDusunce = oncekiDusunceler[oncekiDusunceler.length - 1];
            const revizyonYapildiMi = sonDusunce.revizyonMu;
            // ENTERPRISE ÇÖZÜM: Akıllı pencereleme kullan
            // Önemli pattern'ler (hipotez, problem, karar vb.) geçmişte varsa,
            // o noktadan itibaren tüm geçmişi kullan. Aksi halde son N düşünceyi kullan.
            // Bu, stratejilerin (örneğin HypothesisValidationStrategy) geçmişteki önemli bilgilere
            // erişmesini sağlar.
            const smartHistoryWindow = this.getSmartHistoryWindow(oncekiDusunceler, validatedInput);
            // Akıllı pencereleme ile filtrelenmiş düşünceler üzerinde eksik bilgi tespiti yap
            const oncekiEksikBilgiler = this.detectMissingInformation(smartHistoryWindow, validatedInput);
            if (oncekiEksikBilgiler.length > 0 && !revizyonYapildiMi) {
                oncekiDusuncelerdeSorunVarMi = true;
            }
        }
        return { gerekli: otomatikAksiyonGerekli, detaylar: otomatikAksiyonDetaylari, oncekiDusuncelerdeSorunVarMi };
    }
    /**
     * Response objesini oluşturur.
     */
    buildResponse(validatedInput, contradictions, missingInfo, otomatikAksiyon, depthAnalysis) {
        const response = {
            dusunceNumarasi: validatedInput.dusunceNumarasi,
            toplamDusunceler: validatedInput.toplamDusunceler,
            sonrakiDusunceGerekli: validatedInput.sonrakiDusunceGerekli,
            zamanDamgasi: validatedInput.zamanDamgasi,
            dallar: Object.keys(this.dallar),
            dusunceGecmisiUzunlugu: this.dusunceGecmisi.length
        };
        // Analiz sonuçlarını ekle (varsa)
        const analiz = {};
        if (contradictions.length > 0) {
            analiz.celiskiler = contradictions;
        }
        if (missingInfo.length > 0) {
            analiz.eksikBilgiler = missingInfo;
            analiz.uyari = "⚠️ EKSİK BİLGİ TESPİT EDİLDİ: Lütfen aşağıdaki eksiklikleri tamamlayın!";
        }
        // Depth analysis sonuçlarını ekle
        if (depthAnalysis.seviye !== 'derin' || depthAnalysis.derinlestiriciSorular.length > 0) {
            analiz.derinlikAnalizi = {
                causality: depthAnalysis.scores.Causality,
                abstraction: depthAnalysis.scores.Abstraction,
                perspective: depthAnalysis.scores.Perspective,
                uncertainty: depthAnalysis.scores.Uncertainty,
                tradeOff: depthAnalysis.scores.TradeOff,
                toplamSkor: depthAnalysis.toplamSkor,
                seviye: depthAnalysis.seviye
            };
        }
        // Proactive prompting: Derinleştirici sorular ekle
        if (depthAnalysis.derinlestiriciSorular.length > 0) {
            analiz.derinlestiriciSorular = depthAnalysis.derinlestiriciSorular;
        }
        // Otomatik aksiyon bilgilerini ekle
        if (otomatikAksiyon.gerekli || otomatikAksiyon.oncekiDusuncelerdeSorunVarMi) {
            if (otomatikAksiyon.oncekiDusuncelerdeSorunVarMi && !otomatikAksiyon.gerekli) {
                otomatikAksiyon.detaylar.push(`⚠️ ÖNCEKİ DÜŞÜNCELERDE ÇÖZÜLMEMİŞ SORUN VAR: Lütfen önceki sorunları çözün (sonrakiDusunceGerekli: true zorunlu)`);
            }
            // Dinamik açıklama oluştur
            const aciklamaSebpleri = [];
            if (contradictions.length > 0) {
                aciklamaSebpleri.push("çelişki tespit edildi");
            }
            if (missingInfo.length > 0) {
                aciklamaSebpleri.push("eksik bilgi tespit edildi");
            }
            if (depthAnalysis && depthAnalysis.derinlestiriciSorular.length > 0) {
                aciklamaSebpleri.push("derinleştirici sorular tespit edildi");
            }
            if (otomatikAksiyon.oncekiDusuncelerdeSorunVarMi) {
                aciklamaSebpleri.push("önceki düşüncelerde çözülmemiş sorun var");
            }
            const aciklama = aciklamaSebpleri.length > 0
                ? `Sistem otomatik olarak sonrakiDusunceGerekli'yi true yaptı çünkü ${aciklamaSebpleri.join(", ")}.`
                : "Sistem otomatik olarak sonrakiDusunceGerekli'yi true yaptı.";
            analiz.otomatikAksiyon = {
                gerekli: true,
                detaylar: otomatikAksiyon.detaylar,
                sonrakiDusunceGerekliZorunlu: true,
                aciklama: aciklama
            };
        }
        // Dallanma önerisi: Belirli koşullarda LLM'e dallanma yapmasını öner
        const shouldSuggestBranching = this.shouldSuggestBranching(contradictions, missingInfo, depthAnalysis, validatedInput);
        if (shouldSuggestBranching) {
            if (!analiz.dallanmaOnerisi) {
                analiz.dallanmaOnerisi = {
                    oneriliyor: true,
                    sebep: this.getBranchingReason(contradictions, missingInfo, depthAnalysis),
                    nasil: "Farklı bir yaklaşım denemek için branchFromThought (dallanacağınız düşünce numarası) ve branchId (dal kimliği, örn: 'alternatif-yaklasim-1') parametrelerini kullanarak yeni bir dal oluşturabilirsiniz."
                };
            }
        }
        // Analiz objesi varsa yanıta ekle
        if (Object.keys(analiz).length > 0) {
            response.analiz = analiz;
            response.onemliNot = "⚠️ Bu response'da 'analiz' objesi var. Lütfen analiz sonuçlarını dikkate alın!";
            // Derinleştirici sorular varsa özel uyarı ekle
            if (depthAnalysis.derinlestiriciSorular.length > 0) {
                response.onemliNot += ` 💡 DERİNLEŞTİRİCİ SORULAR (${depthAnalysis.derinlestiriciSorular.length} adet): Lütfen analiz.derinlestiriciSorular'daki soruları dikkate alın ve bir sonraki düşüncede bu konuları ele alın! Bu sorular düşünce derinliğini artırmak için önemlidir.`;
            }
            // Dallanma önerisi varsa özel uyarı ekle
            if (shouldSuggestBranching) {
                response.onemliNot += ` 🌿 DALLANMA ÖNERİSİ: Farklı bir yaklaşım denemek isterseniz, analiz.dallanmaOnerisi'ne bakın!`;
            }
            if (otomatikAksiyon.gerekli || otomatikAksiyon.oncekiDusuncelerdeSorunVarMi) {
                response.onemliNot += " 🔄 OTOMATIK AKSIYON ALINDI: sonrakiDusunceGerekli zorunlu hale getirildi!";
            }
        }
        return response;
    }
    /**
     * Dallanma önerilip önerilmeyeceğini belirler
     */
    shouldSuggestBranching(contradictions, missingInfo, depthAnalysis, validatedInput) {
        // Zaten bir dal içindeyse önerme
        if (validatedInput.dalKimligi) {
            return false;
        }
        // Perspective skoru çok düşükse öner
        if (depthAnalysis.scores.Perspective !== undefined && depthAnalysis.scores.Perspective < 30) {
            return true;
        }
        // Çelişki varsa ve alternatif yaklaşım denenebilirse öner
        // NOT: Çelişki tespit edildiğinde önce revizyon yapılması önerilir,
        // bu yüzden dallanma önerisi sadece revizyon yapılmadıysa veya yeterli değilse önerilir
        // Ancak şu an için çelişki durumunda dallanma önerisini devre dışı bırakıyoruz
        // çünkü revizyon daha öncelikli
        // if (contradictions.length > 0 && validatedInput.dusunceNumarasi > 2) {
        //   return true;
        // }
        // Alternatif senaryolar eksikse öner
        if (missingInfo.some(info => info.includes('Alternatif'))) {
            return true;
        }
        // Toplam skor düşükse ve düşünce sayısı yeterliyse öner
        if (depthAnalysis.toplamSkor < 30 && validatedInput.dusunceNumarasi >= 3) {
            return true;
        }
        return false;
    }
    /**
     * Dallanma önerisinin sebebini döndürür
     */
    getBranchingReason(contradictions, missingInfo, depthAnalysis) {
        // NOT: Çelişki durumunda dallanma önerilmez (revizyon öncelikli)
        // if (contradictions.length > 0) {
        //   return "Çelişki tespit edildi. Alternatif bir yaklaşım denemek faydalı olabilir.";
        // }
        if (missingInfo.some(info => info.includes('Alternatif'))) {
            return "Alternatif yaklaşımlar değerlendirilmemiş. Farklı bir perspektif denemek önerilir.";
        }
        if (depthAnalysis.scores.Perspective !== undefined && depthAnalysis.scores.Perspective < 30) {
            return "Perspektif çeşitliliği düşük. Farklı açılardan bakmak için dallanma yapabilirsiniz.";
        }
        if (depthAnalysis.toplamSkor < 30) {
            return "Düşünce derinliği düşük. Alternatif bir yaklaşım denemek derinliği artırabilir.";
        }
        return "Farklı bir yaklaşım denemek için dallanma yapabilirsiniz.";
    }
    processThought(input) {
        try {
            // 1. Input parametrelerini map et
            const mappedInput = this.mapInputParameters(input);
            // 2. Düşünce verisini hazırla ve normalize et
            const validatedInput = this.prepareThoughtData(mappedInput);
            // 3. Düşünceyi geçmişe ekle
            this.addThoughtToHistory(validatedInput);
            // 4. Logging (eğer aktifse)
            if (!this.disableThoughtLogging) {
                const formattedThought = this.formatThought(validatedInput);
                // MCP protokolü stdout'u JSON-RPC için kullanıyor, bu yüzden log mesajlarını stderr'e yazıyoruz
                console.error(formattedThought);
            }
            // 5. Çelişki tespiti
            const previousThoughts = this.preparePreviousThoughtsForContradictionCheck(validatedInput);
            const contradictions = this.detectContradictions(validatedInput.dusunce, previousThoughts, validatedInput);
            // 6. Eksik bilgi tespiti
            const missingInfo = this.detectMissingInformation(this.dusunceGecmisi, validatedInput);
            // 7. Depth analysis (düşünce derinliği analizi)
            const depthAnalysis = this.analyzeDepth(validatedInput, this.dusunceGecmisi);
            // 8. Otomatik aksiyon gereksinimlerini belirle
            const otomatikAksiyon = this.determineAutomaticActions(contradictions, missingInfo, validatedInput, depthAnalysis);
            // 9. Otomatik aksiyon gerekiyorsa sonrakiDusunceGerekli'yi true yap
            if (otomatikAksiyon.gerekli || otomatikAksiyon.oncekiDusuncelerdeSorunVarMi) {
                validatedInput.sonrakiDusunceGerekli = true;
            }
            // 10. Response objesini oluştur
            const response = this.buildResponse(validatedInput, contradictions, missingInfo, otomatikAksiyon, depthAnalysis);
            // 11. Analiz sonuçlarını logla (eğer varsa ve logging aktifse)
            if (!this.disableThoughtLogging) {
                const formattedAnalysis = this.formatAnalysisResults(contradictions, missingInfo, otomatikAksiyon, depthAnalysis);
                if (formattedAnalysis) {
                    // MCP protokolü stdout'u JSON-RPC için kullanıyor, bu yüzden log mesajlarını stderr'e yazıyoruz
                    console.error(formattedAnalysis);
                }
            }
            return {
                content: [{
                        type: "text",
                        text: JSON.stringify(response, null, 2)
                    }]
            };
        }
        catch (error) {
            return {
                content: [{
                        type: 'text',
                        text: JSON.stringify({
                            error: error instanceof Error ? error.message : String(error),
                            status: 'failed'
                        }, null, 2)
                    }],
                isError: true
            };
        }
    }
    /**
     * Kelimenin zaman kipini analiz eder (Basit NLP)
     * Türkçe sondan eklemeli yapısına uygun suffix analizi yapar.
     */
    analyzeVerbTense(word) {
        const w = word.toLowerCase();
        // Gelecek zaman: -ecek, -acak (yumuşama: -eceğ, -acağ, -acağım, -eceğim)
        // Örn: yapacak, yapacağım, gidecek, gideceğiz, yapacağız
        if (/[ae]c[ae][kgğ]/.test(w) || /[ae]c[ae][kgğ]ı?m?/.test(w) || /[ae]c[ae][kgğ]ı?z?/.test(w))
            return 'future';
        // Şimdiki zaman: -iyor, -mekte, -makta
        // Örn: yapıyor, gelmekte, bakmakta
        if (/iyor|mekte|makta/.test(w))
            return 'present';
        // Geçmiş zaman: -di, -dı, -du, -dü, -ti, -tı, -tu, -tü, -miş, -mış, -muş, -müş
        // Sadece kelime sonundaysa veya şahıs ekiyle bitiyorsa
        // Örn: yaptı, geldi, yapmış, görmüş
        if (/[dt][ıiuü][km]?$/.test(w) || /[dt][ıiuü][km]?n[ıiuü]z?$/.test(w) || /[dt][ıiuü]l[ae]r$/.test(w) || /m[ıiuü]ş/.test(w))
            return 'past';
        return 'unknown';
    }
    /**
     * Kelimenin olumsuzluk içerip içermediğini analiz eder (Basit NLP)
     */
    isNegativeVerb(word) {
        const w = word.toLowerCase();
        // "değil" kelimesi (en net olumsuzluk)
        if (w === 'değil' || w.includes('değil'))
            return true;
        // Olumsuzluk eki -me/-ma
        // Ancak her -me/-ma olumsuzluk değildir (elma, kazma). 
        // Genellikle zaman ekinden önce gelir: yap-ma-yacak, gel-me-di
        // Gelecek zaman olumsuz: yapmayacak, etmeyecek
        if (/m[ae]y?[ae]c[ae][kgğ]/.test(w))
            return true;
        // Şimdiki zaman olumsuz: yapmıyor (mı, mi, mu, mü daralması)
        if (/m[ıiuü]yor/.test(w))
            return true;
        // Geçmiş zaman olumsuz: yapmadı, etmedi
        if (/m[ae]d[ıiuü]/.test(w))
            return true;
        // Geniş zaman olumsuz: yapmam, yapmaz
        if (/m[ae]z/.test(w) || /m[ae]m$/.test(w))
            return true;
        // -miş'li geçmiş zaman olumsuz: yapmamış
        if (/m[ae]m[ıiuü]ş/.test(w))
            return true;
        // Başarısızlık ve olumsuzluk bildiren kelimeler
        if (['başarısız', 'etkisiz', 'hatalı', 'yanlış', 'sorunlu', 'imkansız', 'yetersiz'].some(neg => w.includes(neg)))
            return true;
        return false;
    }
}
//# sourceMappingURL=lib.js.map