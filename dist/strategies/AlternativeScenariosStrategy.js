/**
 * Alternatif Senaryolar Strategy
 * ENTERPRISE: NLP tabanlı akıllı karar ve alternatif tespiti
 * Karar verilmişse, alternatif yaklaşımlar değerlendirilmelidir.
 */
export class AlternativeScenariosStrategy {
    name = 'AlternativeScenarios';
    detect(thoughtsToAnalyze, thoughtHistory, currentThoughtData, contextHelper, nlpAnalyzer) {
        const missing = [];
        if (thoughtsToAnalyze.length === 0) {
            return missing;
        }
        // ENTERPRISE: NLP tabanlı analiz (eğer NLP analyzer mevcutsa)
        if (nlpAnalyzer) {
            const nlpResults = nlpAnalyzer.analyzeTexts(thoughtsToAnalyze.map(t => t.dusunce));
            // Güven skoru kontrolü (enterprise: daha esnek eşik)
            const avgConfidence = nlpResults.reduce((sum, r) => sum + r.confidence, 0) / nlpResults.length;
            const hasSemanticFeatures = nlpResults.some(r => r.semantic.hasDecision || r.semantic.hasAlternative);
            // NLP analizi güvenilirse kullan (eşik: 0.2 - daha esnek)
            if (avgConfidence > 0.2 || hasSemanticFeatures) {
                // ENTERPRISE: Her karar için ayrı alternatif kontrolü
                // Son karar için alternatif değerlendirme yapılıp yapılmadığını kontrol et
                const decisionIndices = [];
                nlpResults.forEach((result, index) => {
                    if (result.semantic.hasDecision) {
                        decisionIndices.push(index);
                    }
                });
                // Eğer karar varsa, son karardan önce veya sonra alternatif değerlendirme var mı kontrol et
                if (decisionIndices.length > 0) {
                    const lastDecisionIndex = decisionIndices[decisionIndices.length - 1];
                    // Son karardan önce alternatif değerlendirme var mı?
                    const hasAlternativeBefore = nlpResults
                        .slice(0, lastDecisionIndex)
                        .some(result => result.semantic.hasAlternative);
                    // Son karardan sonra alternatif değerlendirme var mı?
                    const hasAlternativeAfter = nlpResults
                        .slice(lastDecisionIndex + 1)
                        .some(result => result.semantic.hasAlternative);
                    // Son kararın kendisinde alternatif değerlendirme var mı? (örn: "A ve B değerlendirdim, A'yı seçtim")
                    const lastDecisionHasAlternative = nlpResults[lastDecisionIndex]?.semantic.hasAlternative || false;
                    // Alternatif değerlendirme yoksa eksik bilgi
                    if (!hasAlternativeBefore && !hasAlternativeAfter && !lastDecisionHasAlternative) {
                        missing.push("Alternatif yaklaşımlar değerlendirilmemiş");
                    }
                }
                return missing;
            }
            // NLP analizi düşük güvenilirlikteyse fallback'e geç
        }
        // FALLBACK: Pattern-based analiz (NLP yoksa veya düşük güvenilirlikteyse)
        // ENTERPRISE: Her karar için ayrı alternatif kontrolü
        const decisionIndices = [];
        thoughtsToAnalyze.forEach((t, index) => {
            const lower = t.dusunce.toLowerCase();
            if (lower.includes('karar') ||
                lower.includes('seçim') ||
                lower.includes('tercih') ||
                lower.includes('karar verdim') ||
                lower.includes('seçtim')) {
                decisionIndices.push(index);
            }
        });
        // Eğer karar varsa, son karar için alternatif değerlendirme var mı kontrol et
        if (decisionIndices.length > 0) {
            const lastDecisionIndex = decisionIndices[decisionIndices.length - 1];
            // Son karardan önce alternatif değerlendirme var mı?
            const hasAlternativeBefore = thoughtsToAnalyze
                .slice(0, lastDecisionIndex)
                .some(t => {
                const lower = t.dusunce.toLowerCase();
                return lower.includes('alternatif') ||
                    lower.includes('başka') ||
                    lower.includes('diğer') ||
                    lower.includes('alternatifler') ||
                    lower.includes('seçenek') ||
                    lower.includes('seçenekler') ||
                    lower.includes('opsiyon') ||
                    (lower.includes('değerlendir') && (lower.includes('ve') ||
                        lower.includes('ile') ||
                        lower.includes('karşılaştır'))) ||
                    lower.includes('karşılaştır');
            });
            // Son karardan sonra alternatif değerlendirme var mı?
            const hasAlternativeAfter = thoughtsToAnalyze
                .slice(lastDecisionIndex + 1)
                .some(t => {
                const lower = t.dusunce.toLowerCase();
                return lower.includes('alternatif') ||
                    lower.includes('başka') ||
                    lower.includes('diğer') ||
                    lower.includes('alternatifler') ||
                    lower.includes('seçenek') ||
                    lower.includes('seçenekler') ||
                    lower.includes('opsiyon') ||
                    (lower.includes('değerlendir') && (lower.includes('ve') ||
                        lower.includes('ile') ||
                        lower.includes('karşılaştır'))) ||
                    lower.includes('karşılaştır');
            });
            // Son kararın kendisinde alternatif değerlendirme var mı?
            const lastDecisionText = thoughtsToAnalyze[lastDecisionIndex].dusunce.toLowerCase();
            const lastDecisionHasAlternative = (lastDecisionText.includes('değerlendir') && (lastDecisionText.includes('ve') ||
                lastDecisionText.includes('ile') ||
                lastDecisionText.includes('karşılaştır'))) ||
                lastDecisionText.includes('karşılaştır') ||
                lastDecisionText.includes('alternatif') ||
                lastDecisionText.includes('seçenek');
            // Alternatif değerlendirme yoksa eksik bilgi
            if (!hasAlternativeBefore && !hasAlternativeAfter && !lastDecisionHasAlternative) {
                missing.push("Alternatif yaklaşımlar değerlendirilmemiş");
            }
        }
        return missing;
    }
}
//# sourceMappingURL=AlternativeScenariosStrategy.js.map