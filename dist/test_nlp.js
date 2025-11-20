import { SequentialThinkingServer } from './lib.js';
const server = new SequentialThinkingServer();
console.log("--- NLP Test Başlıyor ---");
// 1. Düşünce: Gelecek Zaman (Plan)
const t1 = {
    dusunce: "Yarın projeyi tamamlayacağız ve teslim edeceğiz",
    dusunceNumarasi: 1,
    toplamDusunceler: 3,
    sonrakiDusunceGerekli: true
};
console.log("\nDüşünce 1 (Plan):", t1.dusunce);
server.processThought(t1);
// 2. Düşünce: Geçmiş Zaman + Olumsuz (Başarısızlık)
const t2 = {
    dusunce: "Maalesef dün projeyi tamamlamadık ve teslim etmedik",
    dusunceNumarasi: 2,
    toplamDusunceler: 3,
    sonrakiDusunceGerekli: true
};
console.log("\nDüşünce 2 (Gerçekleşmeyen):", t2.dusunce);
const result = server.processThought(t2);
const data = JSON.parse(result.content[0].text);
if (data.analiz && data.analiz.celiskiler) {
    console.log("\n✅ ÇELİŞKİ TESPİT EDİLDİ!");
    console.log("Çelişkiler:", JSON.stringify(data.analiz.celiskiler, null, 2));
}
else {
    console.log("\n❌ ÇELİŞKİ TESPİT EDİLEMEDİ!");
    console.log("Analiz:", JSON.stringify(data.analiz, null, 2));
}
console.log("\n--- Test Bitti ---");
//# sourceMappingURL=test_nlp.js.map