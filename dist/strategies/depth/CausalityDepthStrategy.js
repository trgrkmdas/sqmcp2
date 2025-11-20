/**
 * Causality (Nedensellik) Depth Strategy
 * Neden-sonuç ilişkilerini tespit eder
 */
export class CausalityDepthStrategy {
    name = 'Causality';
    // PERFORMANS İYİLEŞTİRMESİ: Set kullanarak O(1) lookup
    causalityWords = new Set([
        'çünkü', 'neden', 'sonuç', 'etki', 'sebep', 'neden-sonuç',
        'neden olur', 'neden olur ki', 'sonucunda', 'dolayısıyla',
        'bu yüzden', 'bu nedenle', 'bu sebeple', 'bunun sonucu',
        'nedeni', 'sebebi', 'etkisi', 'sonucu'
    ]);
    analyze(thought, thoughtHistory) {
        const lower = thought.dusunce.toLowerCase();
        let score = 0;
        // Causality kelimelerini say (Set kullanarak O(1) lookup)
        const causalityCount = Array.from(this.causalityWords).filter(word => lower.includes(word)).length;
        // Her kelime için 15 puan (max 100)
        score = Math.min(causalityCount * 15, 100);
        // Pattern matching: "X çünkü Y" veya "X sonucunda Y"
        const causalityPatterns = [
            /\w+\s+çünkü\s+\w+/gi,
            /\w+\s+sonucunda\s+\w+/gi,
            /\w+\s+neden\s+\w+/gi,
            /\w+\s+bu yüzden\s+\w+/gi
        ];
        const patternMatches = causalityPatterns.reduce((count, pattern) => {
            const matches = thought.dusunce.match(pattern);
            return count + (matches ? matches.length : 0);
        }, 0);
        // Her pattern match için 10 puan ekle
        score += Math.min(patternMatches * 10, 50);
        return Math.min(score, 100);
    }
    getPromptingQuestion(score) {
        if (score < 30) {
            return "Bu konuda 'neden-sonuç' ilişkilerini düşündünüz mü? 'Çünkü', 'sonuç', 'neden' gibi bağlantılar kurdunuz mu?";
        }
        return null;
    }
}
//# sourceMappingURL=CausalityDepthStrategy.js.map