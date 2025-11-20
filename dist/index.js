#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { SequentialThinkingServer } from './lib.js';
const SEQUENTIAL_THINKING_TOOL = {
    name: "sequentialthinking",
    description: `Sıralı düşünme ve problem çözme için detaylı bir araç.
Bu araç, esnek ve uyarlanabilir bir düşünme süreciyle problemleri analiz etmenize yardımcı olur.
Her düşünce, anlayış derinleştikçe önceki içgörüler üzerine inşa edebilir, sorgulayabilir veya revize edebilir.

Bu aracı NE ZAMAN kullanmalısın:
- Karmaşık problemleri adımlara ayırman gerektiğinde
- Analiz yapman veya durum değerlendirmesi yapman istendiğinde
- Planlama veya tasarım yapman gerektiğinde (revizyon için alan bırakarak)
- Çözümü net olmayan problemlerle karşılaştığında
- Çok adımlı çözüm gerektiren görevlerde
- Birden fazla adımda bağlamı koruman gereken durumlarda
- Belirsizlik veya belirsiz durumlar olduğunda
- Şu tetikleyici kelimeler/ifadeler kullanıldığında:
  * Analiz: "analiz et", "analiz yap", "analiz", "incele", "araştır", "değerlendir", "gözden geçir"
  * Düşünme: "düşün", "düşünelim", "düşünmek", "düşünce", "düşünme süreci"
  * Planlama: "planla", "plan yap", "strateji", "taktik", "yaklaşım"
  * Çözme: "çöz", "çözüm", "çözümle", "hall et", "çözüm bul"
  * Karar: "karar ver", "karar", "seçim yap", "tercih et"
  * Açıklama: "açıkla", "detay ver", "anlat", "izah et", "göster"
  * Sorun çözme: "sorun", "problem", "sıkıntı", "zorluk", "engel"
- Kullanıcı karmaşık bir soru sorduğunda veya detaylı açıklama istediğinde

Ana özellikler:
- İlerledikçe toplamDusunceler'i yukarı veya aşağı ayarlayabilirsiniz
- Önceki düşünceleri sorgulayabilir veya revize edebilirsiniz
- Sona ulaşmış gibi görünse bile daha fazla düşünce ekleyebilirsiniz
- Belirsizliği ifade edebilir ve alternatif yaklaşımlar keşfedebilirsiniz
- Her düşünce doğrusal olarak ilerlemek zorunda değil - dallanabilir veya geri dönebilirsiniz
- Çözüm hipotezi oluşturur
- Chain of Thought adımlarına dayalı olarak hipotezi doğrular
- Süreci tatmin olana kadar tekrarlar
- Doğru bir cevap sağlar

Parametreler açıklaması:
- dusunce: Mevcut düşünce adımınız, şunları içerebilir:
* Düzenli analitik adımlar
* Önceki düşüncelerin revizyonları
* Önceki kararlar hakkında sorular
* Daha fazla analiz gerektiğinin farkına varılması
* Yaklaşım değişiklikleri
* Hipotez oluşturma
* Hipotez doğrulama
- sonrakiDusunceGerekli: Daha fazla düşünmeye ihtiyacınız varsa true (sona ulaşmış gibi görünse bile)
- dusunceNumarasi: Sıradaki mevcut numara (gerekirse başlangıç toplamını aşabilir)
- toplamDusunceler: Gerekli düşünce sayısının mevcut tahmini (yukarı/aşağı ayarlanabilir)
- revizyonMu: Bu düşüncenin önceki düşünceyi revize edip etmediğini gösteren boolean
- revizeEttigiDusunce: revizyonMu true ise, hangi düşünce numarasının yeniden gözden geçirildiği
- dallandigiDusunce: Dallanma varsa, dallanma noktası düşünce numarası
- dalKimligi: Mevcut dalın tanımlayıcısı (varsa)
- dahaFazlaDusunceGerekli: Sona ulaşıldığında ama daha fazla düşünce gerektiğinin farkına varıldığında

Kullanım talimatları:
1. Gerekli düşünce sayısı için başlangıç tahmini yap, ancak ayarlamaya hazır ol
2. Önceki düşünceleri sorgulamaktan veya revize etmekten çekinme
3. Gerekirse, "sona" ulaşmış gibi görünse bile daha fazla düşünce eklemekten çekinme
4. Belirsizlik varsa bunu ifade et
5. Önceki düşünceyi revize eden veya yeni yollara dallanan düşünceleri işaretle
6. Mevcut adımla ilgili olmayan bilgileri görmezden gel
7. Uygun olduğunda bir çözüm hipotezi oluştur
8. Chain of Thought adımlarına dayalı olarak hipotezi doğrula
9. Çözümden memnun olana kadar süreci tekrarla
10. Nihai çıktı olarak tek, ideal olarak doğru bir cevap sağla
11. sonrakiDusunceGerekli'yi sadece gerçekten tamamlandığında ve tatmin edici bir cevaba ulaşıldığında false yapın

⚠️ KRİTİK: Analiz Sonuçlarını ZORUNLU OLARAK Dikkate Al:
- Her tool çağrısından sonra response'daki "analiz" objesini MUTLAKA kontrol et
- Eğer "analiz.celiskiler" varsa: Çelişkileri çöz, revizyon yap veya açıkla
- Eğer "analiz.eksikBilgiler" varsa: Bu eksiklikleri MUTLAKA tamamla:
  * "Hipotez oluşturulmuş ancak doğrulama yapılmamış" → Hipotezi test et, doğrula veya kanıtla
  * "Problem analiz edilmiş ancak çözüm önerilmemiş" → Çözüm öner veya çözüm adımları belirle
  * "Problem belirtilmiş ancak detaylı analiz yapılmamış" → Detaylı analiz yap, incele, araştır
  * "Karar verilmiş ancak risk analizi yapılmamış" → Riskleri değerlendir, sakıncaları analiz et
  * "Alternatif yaklaşımlar değerlendirilmemiş" → Alternatifleri incele, karşılaştır, değerlendir
  * "Düşünce süreci sona yaklaşıyor ancak özet/sonuç yok" → Özet çıkar, sonuç belirt
- Eksik bilgiler tespit edildiğinde, sonraki düşüncelerde bu eksiklikleri MUTLAKA ele al
- Eksik bilgiler tamamlanmadan süreci bitirme (sonrakiDusunceGerekli false yapma)
- Analiz sonuçları sadece bilgi değil, ZORUNLU aksiyon gerektiren uyarılardır`,
    inputSchema: {
        type: "object",
        properties: {
            dusunce: {
                type: "string",
                description: "Mevcut düşünce adımınız"
            },
            sonrakiDusunceGerekli: {
                type: "boolean",
                description: "Başka bir düşünce adımına ihtiyaç olup olmadığı"
            },
            dusunceNumarasi: {
                type: "integer",
                description: "Mevcut düşünce numarası (sayısal değer, örn: 1, 2, 3)",
                minimum: 1
            },
            toplamDusunceler: {
                type: "integer",
                description: "Tahmini toplam düşünce sayısı (sayısal değer, örn: 5, 10)",
                minimum: 1
            },
            revizyonMu: {
                type: "boolean",
                description: "Bu düşünce önceki bir düşünceyi revize ediyor mu"
            },
            revizeEttigiDusunce: {
                type: "integer",
                description: "Hangi düşünce yeniden gözden geçiriliyor",
                minimum: 1
            },
            dallandigiDusunce: {
                type: "integer",
                description: "Dallanma noktası düşünce numarası",
                minimum: 1
            },
            dalKimligi: {
                type: "string",
                description: "Dal tanımlayıcısı"
            },
            dahaFazlaDusunceGerekli: {
                type: "boolean",
                description: "Daha fazla düşünce gerekip gerekmediği"
            },
            // Backward compatibility - İngilizce parametreler de destekleniyor
            thought: {
                type: "string",
                description: "Your current thinking step (deprecated, use 'dusunce')"
            },
            nextThoughtNeeded: {
                type: "boolean",
                description: "Whether another thought step is needed (deprecated, use 'sonrakiDusunceGerekli')"
            },
            thoughtNumber: {
                type: "integer",
                description: "Current thought number (deprecated, use 'dusunceNumarasi')",
                minimum: 1
            },
            totalThoughts: {
                type: "integer",
                description: "Estimated total thoughts needed (deprecated, use 'toplamDusunceler')",
                minimum: 1
            },
            isRevision: {
                type: "boolean",
                description: "Whether this revises previous thinking (deprecated, use 'revizyonMu')"
            },
            revisesThought: {
                type: "integer",
                description: "Which thought is being reconsidered (deprecated, use 'revizeEttigiDusunce')",
                minimum: 1
            },
            branchFromThought: {
                type: "integer",
                description: "Branching point thought number (deprecated, use 'dallandigiDusunce')",
                minimum: 1
            },
            branchId: {
                type: "string",
                description: "Branch identifier (deprecated, use 'dalKimligi')"
            },
            needsMoreThoughts: {
                type: "boolean",
                description: "If more thoughts are needed (deprecated, use 'dahaFazlaDusunceGerekli')"
            }
        },
        // Required validation is done in lib.ts after parameter mapping
        // This allows both Turkish and English parameter names to work
        required: []
    }
};
const server = new Server({
    name: "sequential-thinking-server",
    version: "0.2.0",
}, {
    capabilities: {
        tools: {},
    },
});
const thinkingServer = new SequentialThinkingServer();
server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: [SEQUENTIAL_THINKING_TOOL],
}));
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    if (request.params.name === "sequentialthinking") {
        return thinkingServer.processThought(request.params.arguments);
    }
    return {
        content: [{
                type: "text",
                text: `Unknown tool: ${request.params.name}`
            }],
        isError: true
    };
});
async function runServer() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    // MCP protokolü stdout'u JSON-RPC için kullanıyor, bu yüzden log mesajlarını stderr'e yazıyoruz
    console.error("Sequential Thinking MCP Server running on stdio");
}
runServer().catch((error) => {
    console.error("Fatal error running server:", error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map