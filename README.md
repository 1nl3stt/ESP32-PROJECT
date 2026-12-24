# NotKanadı — ESP32 Ders Kayıt ve Not Sistemi

ESP32 ses kaydını Vercel API'sine yükler. Vercel, WAV dosyasını Supabase Storage'daki private `audio-queue` bucket'ına kaydeder ve `sessions` tablosuna kuyruk kaydı açar. Bilgisayardaki Python Worker kuyruğu kontrol eder, WAV dosyasını indirir, `aa.py` ile işler ve transkript/notları Vercel'e geri gönderir.

## Depo yapısı

- `web/` — Next.js 15 arayüzü ve API rotaları. Vercel Root Directory: `web`.
- `pc-worker/` — Bilgisayarda çalışacak Python Worker.
- `esp32/` — ESP32 için Vercel yükleme yardımcıları ve gizli ayar şablonu.
- `supabase/schema.sql` — Oturum tablosu ve indeks.

## Supabase kurulumu

1. Supabase projesinde SQL Editor'ü aç.
2. `supabase/schema.sql` içeriğini çalıştır.
3. Storage bölümünde `audio-queue` adında **private** bucket oluştur.

## Vercel kurulumu

- Root Directory: `web`
- Environment Variables:
  - `NOT_TOKEN`
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`

## Bilgisayar Worker kurulumu

`pc-worker` klasöründe `requirements.txt` bağımlılıklarını kur ve şu ortam değişkenlerini tanımla:

- `VERCEL_URL` — ör. `https://proje-adin.vercel.app`
- `NOT_TOKEN` — Vercel'deki değerle aynı
- `GROQ_API_KEY` — Groq API anahtarı

Worker komutu: `python worker.py`

Worker ayrıca `pc-worker/aa.py` modülünü bekler. Bu dosya, mevcut `aa (2).py` içeriğinden `OUT_DIR`, `Session`, `esp_note_line`, `process_session` ve `render_markdown` tanımlarını sağlamalıdır.

## ESP32 kurulumu

1. `esp32/secrets.h.example` dosyasını `secrets.h` adıyla kopyala.
2. Wi-Fi, Vercel adresi ve `NOT_TOKEN` değerlerini yerel `secrets.h` dosyasında doldur.
3. `secrets.h` dosyasını GitHub'a yükleme.
4. `vercel_sync.h` yardımcılarını mevcut ESP32 sketch'ine dahil et; kayıt tamamlandığında `uploadWavToVercel(...)` çağrılmalı.

## Önemli tamamlanmamış kaynaklar

Bu depoda şu an web tarafı, Worker iskeleti ve ESP32 HTTP yardımcı başlığı bulunur. Tam çalışır uçtan uca kurulum için `pc-worker/aa.py` ve bu yardımcıları çağıran tam `esp32/not_cihazi.ino` sketch'i henüz eklenmelidir. Bu iki kaynak olmadan Worker ve ESP32 firmware'i tek başına derlenip çalıştırılamaz.

## Güvenlik

Gerçek Groq anahtarı, Supabase Service Role Key, `NOT_TOKEN`, Wi-Fi parolası ve `secrets.h` depoya konulmamalıdır. `.gitignore` bu dosyaları ve ses kayıtlarını dışarıda tutar.
