/**
 * Problem-Analiz-Çözüm Pattern Strategy
 * ENTERPRISE: NLP tabanlı akıllı problem, analiz ve çözüm tespiti
 * Problem analiz edilmişse, çözüm önerilmelidir.
 */
export class ProblemAnalysisSolutionStrategy {
    name = 'ProblemAnalysisSolution';
    detect(thoughtsToAnalyze, thoughtHistory, currentThoughtData, contextHelper, nlpAnalyzer) {
        const missing = [];
        if (thoughtsToAnalyze.length === 0) {
            return missing;
        }
        // ENTERPRISE: NLP tabanlı analiz (eğer NLP analyzer mevcutsa)
        if (nlpAnalyzer) {
            const nlpResults = nlpAnalyzer.analyzeTexts(thoughtsToAnalyze.map(t => t.dusunce));
            // NLP ile tespit (daha akıllı)
            const hasProblem = nlpResults.some(result => result.semantic.hasProblem);
            const hasAnalysis = nlpResults.some(result => result.semantic.hasAnalysis);
            const hasSolution = nlpResults.some(result => result.semantic.hasSolution);
            // Güven skoru kontrolü (enterprise: daha esnek eşik)
            const avgConfidence = nlpResults.reduce((sum, r) => sum + r.confidence, 0) / nlpResults.length;
            // NLP analizi güvenilirse kullan (eşik: 0.2 - daha esnek)
            // Eğer semantic özellikler tespit edildiyse, güven skoru düşük olsa bile kullan
            const hasSemanticFeatures = hasProblem || hasAnalysis || hasSolution;
            if (avgConfidence > 0.2 || hasSemanticFeatures) {
                // Problem analiz edilmiş ama çözüm yok
                if (hasProblem && hasAnalysis && !hasSolution) {
                    // Context matching: Problem ve analiz aynı konudan mı bahsediyor?
                    const problemThoughts = thoughtsToAnalyze.filter((t, i) => nlpResults[i].semantic.hasProblem);
                    const analysisThoughts = thoughtsToAnalyze.filter((t, i) => nlpResults[i].semantic.hasAnalysis);
                    if (problemThoughts.length > 0 && analysisThoughts.length > 0 && contextHelper) {
                        const problemText = problemThoughts.map(t => t.dusunce).join(' ');
                        const analysisText = analysisThoughts.map(t => t.dusunce).join(' ');
                        if (contextHelper.hasCommonContext(problemText, analysisText, 2)) {
                            missing.push("Problem analiz edilmiş ancak çözüm önerilmemiş");
                        }
                    }
                    else if (problemThoughts.length > 0 && analysisThoughts.length > 0) {
                        missing.push("Problem analiz edilmiş ancak çözüm önerilmemiş");
                    }
                }
                // Problem var ama analiz yok
                if (hasProblem && !hasAnalysis && !hasSolution) {
                    missing.push("Problem belirtilmiş ancak detaylı analiz yapılmamış");
                }
                return missing;
            }
            // NLP analizi düşük güvenilirlikteyse fallback'e geç
        }
        // FALLBACK: Pattern-based analiz (NLP yoksa veya düşük güvenilirlikteyse)
        const hasProblem = thoughtsToAnalyze.some(t => {
            const lower = t.dusunce.toLowerCase();
            return lower.includes('problem') ||
                lower.includes('sorun') ||
                lower.includes('zorluk') ||
                lower.includes('engel') ||
                lower.includes('sıkıntı');
        });
        const hasAnalysis = thoughtsToAnalyze.some(t => {
            const lower = t.dusunce.toLowerCase();
            return lower.includes('analiz') ||
                lower.includes('incele') ||
                lower.includes('değerlendir') ||
                lower.includes('araştır') ||
                lower.includes('gözden geçir');
        });
        const hasSolution = thoughtsToAnalyze.some(t => {
            const lower = t.dusunce.toLowerCase();
            return lower.includes('çözüm') ||
                lower.includes('çözmek') ||
                lower.includes('çözeceğim') ||
                lower.includes('çözdüm') ||
                lower.includes('çözdük') ||
                lower.includes('çözüldü') ||
                lower.includes('hall ettim') ||
                lower.includes('düzelttim') ||
                lower.includes('düzeldi');
        });
        // Problem analiz edilmiş ama çözüm yok
        if (hasProblem && hasAnalysis && !hasSolution) {
            // CONTEXT MATCHING - Problem ve analiz aynı konudan mı bahsediyor?
            const problemThoughts = thoughtsToAnalyze.filter(t => {
                const lower = t.dusunce.toLowerCase();
                return lower.includes('problem') ||
                    lower.includes('sorun') ||
                    lower.includes('zorluk') ||
                    lower.includes('engel') ||
                    lower.includes('sıkıntı');
            });
            const analysisThoughts = thoughtsToAnalyze.filter(t => {
                const lower = t.dusunce.toLowerCase();
                return lower.includes('analiz') ||
                    lower.includes('incele') ||
                    lower.includes('değerlendir') ||
                    lower.includes('araştır') ||
                    lower.includes('gözden geçir');
            });
            // Aynı konudan mı bahsediliyor?
            if (problemThoughts.length > 0 && analysisThoughts.length > 0 && contextHelper) {
                const problemText = problemThoughts.map(t => t.dusunce).join(' ');
                const analysisText = analysisThoughts.map(t => t.dusunce).join(' ');
                if (contextHelper.hasCommonContext(problemText, analysisText, 2)) {
                    missing.push("Problem analiz edilmiş ancak çözüm önerilmemiş");
                }
            }
            else if (problemThoughts.length > 0 && analysisThoughts.length > 0) {
                // Context helper yoksa, basit kontrol yap
                missing.push("Problem analiz edilmiş ancak çözüm önerilmemiş");
            }
        }
        // Problem var ama analiz yok
        if (hasProblem && !hasAnalysis && !hasSolution) {
            missing.push("Problem belirtilmiş ancak detaylı analiz yapılmamış");
        }
        return missing;
    }
}
//# sourceMappingURL=ProblemAnalysisSolutionStrategy.js.map