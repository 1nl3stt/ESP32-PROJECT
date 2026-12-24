import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "NotKanadı — Ders ve Konu Notları",
  description: "ESP32 ders kayıtları için ders ve konu bazlı not arayüzü",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}