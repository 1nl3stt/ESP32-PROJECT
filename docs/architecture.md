# NotKanadı veri akışı

## Kayıt ve işleme

- ESP32, kayıt tamamlandığında WAV dosyasını HTTPS üzerinden web API'sine yükler.
- Web API, dosyayı Supabase Storage içindeki private `audio-queue` bucket'ına koyar.
- Aynı işlemde `public.sessions` tablosunda `queued` durumunda bir oturum oluşturulur.
- PC Worker, `NOT_TOKEN` ile korunan `/api/queue/next` rotasını periyodik olarak çağırır.
- Worker dosyayı Supabase'den indirir ve yerel işlem modülüne verir.
- İşlem sonucu `/api/queue/complete` rotasına gönderilir.
- Web arayüzü `/api/sessions` ve `/api/note` rotaları üzerinden sonuçları gösterir.

## Durumlar

Önerilen durum geçişleri:

`queued → processing → done`

Hata halinde:

`queued/processing → failed`

Worker, aynı oturumu iki kez işlememek için kuyruğu atomik biçimde claim etmelidir. İşlem başarısızsa hata mesajı `error_msg` alanında tutulmalıdır.

## Ortam değişkenleri

Vercel (web uygulaması):
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NOT_TOKEN`

Bilgisayar (PC Worker):
- `GROQ_API_KEY`
- `NOT_TOKEN`
- `VERCEL_URL`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Değerleri yalnızca Vercel Environment Variables veya bilgisayardaki yerel ortam değişkenlerinde tanımla. Bu dosyaya gerçek değer yazma.
