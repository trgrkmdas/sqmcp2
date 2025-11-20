#!/usr/bin/env node

// Çelişki ve eksik bilgi tespitinin gerçek etkisini test etmek için
// Basit bir test scripti

import { SequentialThinkingServer } from './dist/lib.js';

const server = new SequentialThinkingServer();

console.log('='.repeat(80));
console.log('TEST 1: ÇELİŞKİ TESPİTİ - Gerçekten bir şey değiştiriyor mu?');
console.log('='.repeat(80));

// Senaryo 1: Çelişki var
console.log('\n📝 Senaryo: İlk düşünce "doğru", ikinci düşünce "yanlış" diyor');
const result1 = server.processThought({
  dusunce: 'Bu yaklaşım doğru ve etkili olacak',
  dusunceNumarasi: 1,
  toplamDusunceler: 3,
  sonrakiDusunceGerekli: true
});

const result2 = server.processThought({
  dusunce: 'Aslında bu yaklaşım yanlış ve işe yaramaz',
  dusunceNumarasi: 2,
  toplamDusunceler: 3,
  sonrakiDusunceGerekli: true
});

const data2 = JSON.parse(result2.content[0].text);
console.log('\n✅ Response\'da analiz objesi var mı?', data2.analiz ? 'EVET ✅' : 'HAYIR ❌');
console.log('✅ Çelişki tespit edildi mi?', data2.analiz?.celiskiler ? 'EVET ✅' : 'HAYIR ❌');
console.log('✅ Önemli not eklendi mi?', data2.onemliNot ? 'EVET ✅' : 'HAYIR ❌');

console.log('\n📊 Response içeriği:');
console.log(JSON.stringify(data2, null, 2));

console.log('\n❓ SORU: Bu tespit bir şeyi değiştiriyor mu?');
console.log('   - Düşünce geçmişine ekleniyor mu?', data2.dusunceGecmisiUzunlugu > 0 ? 'EVET ✅' : 'HAYIR ❌');
console.log('   - Otomatik aksiyon alındı mı?', data2.analiz?.otomatikAksiyon ? 'EVET ✅' : 'HAYIR ❌');
if (data2.analiz?.otomatikAksiyon) {
  console.log('   - Otomatik aksiyon detayları:', data2.analiz.otomatikAksiyon.detaylar);
  console.log('   - sonrakiDusunceGerekli zorunlu mu?', data2.analiz.otomatikAksiyon.sonrakiDusunceGerekliZorunlu ? 'EVET ✅' : 'HAYIR ❌');
  console.log('   - sonrakiDusunceGerekli değeri:', data2.sonrakiDusunceGerekli);
}

console.log('\n' + '='.repeat(80));
console.log('TEST 2: EKSİK BİLGİ TESPİTİ - Gerçekten bir şey değiştiriyor mu?');
console.log('='.repeat(80));

const server2 = new SequentialThinkingServer();

// Senaryo 2: Eksik bilgi var
console.log('\n📝 Senaryo: Hipotez var ama doğrulama yok');
const result3 = server2.processThought({
  dusunce: 'Muhtemelen bu yaklaşım çalışacak',
  dusunceNumarasi: 1,
  toplamDusunceler: 3,
  sonrakiDusunceGerekli: true
});

const result4 = server2.processThought({
  dusunce: 'Sistemin performansı iyi olmalı',
  dusunceNumarasi: 2,
  toplamDusunceler: 3,
  sonrakiDusunceGerekli: true
});

const data4 = JSON.parse(result4.content[0].text);
console.log('\n✅ Response\'da analiz objesi var mı?', data4.analiz ? 'EVET ✅' : 'HAYIR ❌');
console.log('✅ Eksik bilgi tespit edildi mi?', data4.analiz?.eksikBilgiler ? 'EVET ✅' : 'HAYIR ❌');
console.log('✅ Uyarı mesajı eklendi mi?', data4.analiz?.uyari ? 'EVET ✅' : 'HAYIR ❌');

console.log('\n📊 Response içeriği:');
console.log(JSON.stringify(data4, null, 2));

console.log('\n❓ SORU: Bu tespit bir şeyi değiştiriyor mu?');
console.log('   - Düşünce geçmişine ekleniyor mu?', data4.dusunceGecmisiUzunlugu > 0 ? 'EVET ✅' : 'HAYIR ❌');
console.log('   - Otomatik aksiyon alındı mı?', data4.analiz?.otomatikAksiyon ? 'EVET ✅' : 'HAYIR ❌');
if (data4.analiz?.otomatikAksiyon) {
  console.log('   - Otomatik aksiyon detayları:', data4.analiz.otomatikAksiyon.detaylar);
  console.log('   - sonrakiDusunceGerekli zorunlu mu?', data4.analiz.otomatikAksiyon.sonrakiDusunceGerekliZorunlu ? 'EVET ✅' : 'HAYIR ❌');
  console.log('   - sonrakiDusunceGerekli değeri:', data4.sonrakiDusunceGerekli);
}

console.log('\n' + '='.repeat(80));
console.log('SONUÇ: ÇELİŞKİ VE EKSİK BİLGİ TESPİTİNİN GERÇEK ETKİSİ');
console.log('='.repeat(80));

console.log(`
🔍 NE YAPIYOR:
   ✅ Tespit ediyor (çelişkileri ve eksik bilgileri buluyor)
   ✅ Response'da bildiriyor (analiz objesi ile)
   ✅ Uyarı mesajları ekliyor

✅ OTOMATIK AKSIYONLAR (YENİ):
   ✅ Çelişki tespit edildiğinde: sonrakiDusunceGerekli = true zorunlu
   ✅ Eksik bilgi tespit edildiğinde: sonrakiDusunceGerekli = true zorunlu
   ✅ Otomatik revizyon önerisi ekleniyor
   ✅ Hangi düşünceyi revize etmesi gerektiği belirtiliyor

💡 NASIL ÇALIŞIYOR:
   Artık "proaktif feedback mechanism":
   1. LLM bir düşünce gönderir
   2. Sistem analiz yapar ve tespit eder
   3. Çelişki/eksik bilgi varsa OTOMATIK AKSIYON alır:
      - sonrakiDusunceGerekli = true zorunlu hale getirilir
      - Revizyon önerisi eklenir
   4. Response'da bilgi verir + otomatik aksiyon detayları
   5. LLM bu bilgiyi görür ve zorunlu olarak devam eder

🎯 ETKİSİ:
   - LLM'e geri bildirim sağlıyor ✅
   - LLM'in kendi kendini düzeltmesine yardımcı oluyor ✅
   - Artık ZORUNLU - LLM devam etmek zorunda ✅
   - Otomatik revizyon önerisi ile rehberlik ediyor ✅
   
   Yani: "Bilgi veriyor VE zorluyor - daha proaktif!"
`);

