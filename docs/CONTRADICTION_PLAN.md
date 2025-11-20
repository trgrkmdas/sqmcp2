# Çelişki Tespiti - Uygulama Planı ve Dikkat Edilmesi Gerekenler

## 🎯 Amaç
LLM'in önceki düşüncelerle çelişen yeni düşünceler üretmesini tespit edip, geri bildirim sağlamak.

## ⚠️ Dikkat Edilmesi Gerekenler

### 1. **False Positive Problemi**
**Sorun**: Basit keyword matching yanlış alarm verebilir.

**Örnek**:
- "Bu doğru değil" → "doğru" ve "değil" kelimeleri var ama çelişki yok (kendi içinde tutarlı)
- "X yanlış, Y doğru" → Farklı konulardan bahsediyor, çelişki değil

**Çözüm**:
- Context window kullan (kelimelerin etrafındaki 20-30 karakter)
- Aynı konudan mı bahsediliyor kontrol et
- Revizyon işaretli düşünceleri daha dikkatli değerlendir

### 2. **Türkçe Dil Özellikleri**
**Sorun**: Türkçe'de çekimler, ekler, olumsuzluk farklı şekillerde ifade edilebilir.

**Örnekler**:
- "yapılmaz" vs "yapılmamalı" vs "yapılamaz"
- "değil" vs "olmaz" vs "yok"
- "başarılı" vs "başarısız" vs "başarısız olur"

**Çözüm**:
- Kök kelimeleri kullan (stemming basit versiyonu)
- Çoklu varyasyonları kontrol et
- Olumsuzluk eklerini dikkate al

### 3. **Context Matching Zorluğu**
**Sorun**: İki düşünce farklı konulardan bahsediyorsa çelişki değildir.

**Örnek**:
- Düşünce 1: "A yaklaşımı doğru"
- Düşünce 2: "B yaklaşımı yanlış"
- → Çelişki değil, farklı konular

**Çözüm**:
- Ortak anahtar kelimeleri kontrol et
- Context window içinde benzer kelimeler var mı bak
- Sayısal çelişkilerde özellikle dikkatli ol

### 4. **Performans**
**Sorun**: Her yeni düşünce için tüm geçmişi kontrol etmek maliyetli olabilir.

**Çözüm**:
- Son N düşünceyi kontrol et (örn: son 10)
- Veya sadece aynı dal içindeki düşünceleri kontrol et
- Erken çıkış (early exit) kullan

### 5. **Revizyon Durumları**
**Sorun**: Revizyon yapılan düşünceler kasıtlı çelişki içerebilir.

**Örnek**:
- Düşünce 2: "X doğru" (revizyonMu: false)
- Düşünce 3: "X yanlış" (revizyonMu: true, revizeEttigiDusunce: 2)
- → Bu çelişki değil, kasıtlı revizyon

**Çözüm**:
- Revizyon işaretli düşünceleri çelişki olarak işaretleme
- Ama revizyon yapılmışsa bunu analiz sonucuna ekle (bilgilendirme amaçlı)

### 6. **Dallanma (Branching) Durumları**
**Sorun**: Farklı dallardaki düşünceler birbiriyle çelişebilir ama bu normaldir.

**Örnek**:
- Ana dal: "X yaklaşımı kullan"
- Y dalı: "Y yaklaşımı kullan"
- → Çelişki değil, alternatif senaryolar

**Çözüm**:
- Sadece aynı dal içindeki düşünceleri karşılaştır
- Veya ana daldaki düşünceleri kontrol et

## 📋 Uygulama Stratejisi

### Adım 1: Basit ve Güvenli Başla
1. Sadece açık zıt kelime çiftlerini kontrol et
2. Context matching ekle (basit versiyon)
3. Revizyon ve dallanma durumlarını filtrele

### Adım 2: İyileştir
1. Daha fazla zıt kelime çifti ekle
2. Sayısal çelişki tespitini geliştir
3. Performans optimizasyonu

### Adım 3: Test Et
1. Gerçek kullanım senaryolarında test et
2. False positive oranını ölç
3. Gerekirse threshold'ları ayarla

## 🔍 Algoritma Detayları

### Zıt Kelime Çiftleri
```typescript
const negationPairs = [
  // Doğruluk/Yanlışlık
  { pos: ['doğru', 'kesinlikle', 'evet', 'var', 'olur', 'uygun'], 
    neg: ['yanlış', 'değil', 'hayır', 'yok', 'olmaz', 'uygun değil'] },
  
  // Başarı/Başarısızlık
  { pos: ['başarılı', 'çalışır', 'işe yarar', 'etkili'], 
    neg: ['başarısız', 'çalışmaz', 'işe yaramaz', 'etkisiz'] },
  
  // Artış/Azalış
  { pos: ['yüksek', 'artar', 'büyür', 'artış', 'fazla'], 
    neg: ['düşük', 'azalır', 'küçülür', 'azalış', 'az'] },
  
  // Olumlu/Olumsuz
  { pos: ['iyi', 'faydalı', 'avantaj', 'olumlu'], 
    neg: ['kötü', 'zararlı', 'dezavantaj', 'olumsuz'] }
];
```

### Context Matching
- Her zıt kelime çifti için, kelimelerin etrafındaki 30 karakteri al
- Ortak kelimeleri kontrol et (en az 2-3 ortak kelime)
- Aynı konudan bahsediliyor mu değerlendir

### Sayısal Çelişki
- Sayıları çıkar
- Sayıların etrafındaki context'i al
- Ortak context kelimeleri var mı kontrol et
- Varsa ve sayılar farklıysa çelişki olarak işaretle

## 🚀 Uygulama Sırası

1. ✅ Interface tanımla
2. ✅ Temel zıt kelime çiftlerini ekle
3. ✅ detectContradictions() metodunu yaz
4. ✅ processThought()'a entegre et
5. ✅ Test et ve iyileştir

