# NotKanadı — ESP32 Ders Kayıt Sistemi

NotKanadı, ESP32 üzerinden ders ses kaydı alır; kayıtları geçici olarak Supabase Storage üzerinde tutar. Bilgisayarda çalışan Python Worker, tamamlanan kayıtları Vercel API kuyruğundan alır, WAV dosyasını indirir, konuşmayı yazıya çevirir ve ders notlarını tekrar web uygulamasına gönderir.

## Mimari

1. ESP32 kaydı WAV olarak hazırlar ve Vercel üzerindeki yükleme API'sine gönderir.
2. Vercel API dosyayı özel (private) Supabase Storage kovasına yükler ve `sessions` tablosuna `queued` durumunda kayıt açar.
3. Bilgisayardaki `pc-worker` kuyruğu düzenli aralıklarla kontrol eder.
4. Worker WAV dosyasını Supabase'den indirir, `aa.py` işlem modülüyle transkripsiyon ve not üretimini yapar.
5. Worker sonucu Vercel API'sine gönderir; web arayüzü notları gösterir.

Ses dosyaları geçici saklama içindir. İşleme tamamlandıktan sonra silme politikası/temizleme görevi ayrıca yapılandırılmalıdır.

## Klasörler

- `web/` — Next.js web arayüzü ve API rotaları (Vercel'e buradan deploy edilir).
- `pc-worker/` — Bilgisayarda çalışacak Python Worker ve ses işleme modülü.
- `esp32/` — ESP32 kayıt ve Vercel senkronizasyon kodu.
- `supabase/schema.sql` — Veritabanı şeması.

## Kurulum özeti

1. `supabase/schema.sql` dosyasını Supabase SQL Editor'de çalıştır.
2. Supabase Storage'da `audio-queue` isimli **private** bucket oluştur.
3. Vercel projesinin Root Directory değerini `web` yap.
4. Vercel ve bilgisayar ortam değişkenlerini kendi panellerinde tanımla. Gerçek anahtarları GitHub'a koyma.
5. `web/` uygulamasını Vercel'e deploy et.
6. Bilgisayarda `pc-worker/` bağımlılıklarını kurup Worker'ı başlat.
7. ESP32'ye kendi Wi-Fi bilgilerini içeren yerel `secrets.h` dosyasını ekle; bu dosya depoya yüklenmemelidir.

## Güvenlik

- `.env*`, `secrets.h`, kayıt dosyaları ve Python cache dosyaları Git tarafından yok sayılır.
- Supabase Service Role Key, Groq API Key, `NOT_TOKEN` ve Wi-Fi parolaları asla commit edilmemelidir.
- Bu depo başlangıç altyapısını içerir. Uygulama/ESP32 kaynak dosyaları eksikse, ilgili gerçek kaynaklar eklenmeden sistemin deploy edilebilir olduğu varsayılmamalıdır.
