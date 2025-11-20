/**
 * Risk Analizi Eksikliği Strategy
 * ENTERPRISE: NLP tabanlı akıllı karar ve risk analizi tespiti
 * Karar verilmişse, risk analizi yapılmalıdır.
 */
export class RiskAnalysisStrategy {
    name = 'RiskAnalysis';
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
            const hasSemanticFeatures = nlpResults.some(r => r.semantic.hasDecision || r.semantic.hasRiskAnalysis);
            // NLP analizi güvenilirse kullan (eşik: 0.2 - daha esnek)
            if (avgConfidence > 0.2 || hasSemanticFeatures) {
                // ENTERPRISE: Her karar için ayrı risk analizi kontrolü
                // Son karar için risk analizi yapılıp yapılmadığını kontrol et
                const decisionIndices = [];
                nlpResults.forEach((result, index) => {
                    if (result.semantic.hasDecision) {
                        decisionIndices.push(index);
                    }
                });
                // Eğer karar varsa, son karar için risk analizi var mı kontrol et
                if (decisionIndices.length > 0) {
                    const lastDecisionIndex = decisionIndices[decisionIndices.length - 1];
                    // ENTERPRISE: Aynı düşüncede hem karar hem risk analizi varsa, eksik bilgi yok
                    const lastDecisionHasRisk = nlpResults[lastDecisionIndex]?.semantic.hasRiskAnalysis || false;
                    // Son karardan sonra risk analizi var mı?
                    const hasRiskAfterLastDecision = nlpResults
                        .slice(lastDecisionIndex + 1)
                        .some(result => result.semantic.hasRiskAnalysis);
                    // Son karardan sonra risk analizi yoksa VE aynı düşüncede de yoksa eksik bilgi
                    if (!hasRiskAfterLastDecision && !lastDecisionHasRisk) {
                        missing.push("Karar verilmiş ancak risk analizi yapılmamış");
                    }
                }
                return missing;
            }
            // NLP analizi düşük güvenilirlikteyse fallback'e geç
        }
        // FALLBACK: Pattern-based analiz (NLP yoksa veya düşük güvenilirlikteyse)
        // ENTERPRISE: Her karar için ayrı risk analizi kontrolü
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
        // Eğer karar varsa, son karar için risk analizi var mı kontrol et
        if (decisionIndices.length > 0) {
            const lastDecisionIndex = decisionIndices[decisionIndices.length - 1];
            // ENTERPRISE: Aynı düşüncede hem karar hem risk analizi varsa, eksik bilgi yok
            const lastDecisionText = thoughtsToAnalyze[lastDecisionIndex].dusunce.toLowerCase();
            const lastDecisionHasRisk = lastDecisionText.includes('risk') ||
                lastDecisionText.includes('sakınca') ||
                lastDecisionText.includes('dezavantaj') ||
                lastDecisionText.includes('olumsuz') ||
                lastDecisionText.includes('zarar') ||
                lastDecisionText.includes('tehlike');
            // Son karardan sonra risk analizi var mı?
            const hasRiskAfterLastDecision = thoughtsToAnalyze
                .slice(lastDecisionIndex + 1)
                .some(t => {
                const lower = t.dusunce.toLowerCase();
                return lower.includes('risk') ||
                    lower.includes('sakınca') ||
                    lower.includes('dezavantaj') ||
                    lower.includes('olumsuz') ||
                    lower.includes('zarar') ||
                    lower.includes('tehlike');
            });
            // Son karardan sonra risk analizi yoksa VE aynı düşüncede de yoksa eksik bilgi
            if (!hasRiskAfterLastDecision && !lastDecisionHasRisk) {
                missing.push("Karar verilmiş ancak risk analizi yapılmamış");
            }
        }
        return missing;
    }
}
//# sourceMappingURL=RiskAnalysisStrategy.js.map