# Claude Muhasebe

Küçük ve orta ölçekli işletmeler için bulut tabanlı, kiralama (SaaS) modeliyle
kullanılan bir ön muhasebe programı. Paraşüt, İşbaşı ve Bizim Hesap benzeri
temel özellikleri sunar:

- **Kayıt / Kiralama akışı** — İşletmeniz kayıt olduğunda otomatik olarak bir
  hesap (kiracı) ve yönetici kullanıcı oluşturulur, 14 günlük ücretsiz deneme
  başlar.
- **Cari Hesaplar** — Müşteri ve tedarikçi kayıtları, hesap ekstresi, güncel
  bakiye takibi.
- **Ürün / Hizmet** — Ürün ve hizmet kataloğu, stok miktarı ve kritik stok
  uyarısı.
- **Faturalar** — Satış ve alış faturaları, çoklu kalem, otomatik KDV ve
  toplam hesaplama, fatura kesildiğinde stok ve cari bakiyenin otomatik
  güncellenmesi.
- **Kasa & Banka** — Birden fazla kasa/banka hesabı, tahsilat/ödeme ve
  diğer gelir/gider hareketleri.
- **Panel & Raporlar** — Toplam alacak/borç, kasa/banka bakiyesi, aylık
  gelir-gider özeti, cari bakiye raporu.

Bu proje [Next.js](https://nextjs.org) (App Router), TypeScript, Tailwind CSS
ve [Prisma](https://www.prisma.io) (SQLite) ile geliştirilmiştir.

## Kod bilginiz olmasa bile: yerelde nasıl çalıştırılır?

Aşağıdaki adımları bir terminal (komut satırı) üzerinden sırasıyla
çalıştırmanız yeterlidir.

1. **Gerekli programı kurun:** Bilgisayarınızda [Node.js](https://nodejs.org)
   (18 veya üzeri) kurulu olmalı.
2. **Proje bağımlılıklarını kurun:**

   ```bash
   npm install
   ```

3. **Ortam değişkenlerini ayarlayın:** `.env.example` dosyasını `.env` olarak
   kopyalayın (bu adım genelde otomatik yapılır, `.env` zaten mevcutsa
   atlayabilirsiniz).

   ```bash
   cp .env.example .env
   ```

4. **Veritabanını oluşturun:**

   ```bash
   npx prisma migrate deploy
   ```

5. *(Opsiyonel)* **Demo veri ile deneyin:** Örnek bir işletme, cari, ürün ve
   fatura verisiyle uygulamayı hemen görmek isterseniz:

   ```bash
   npm run db:seed
   ```

   Bu komut sonrasında `demo@example.com` / `demo1234` bilgileriyle giriş
   yapabilirsiniz. (Kendi işletmenizle denemek isterseniz bu adımı atlayıp
   doğrudan uygulama üzerinden "Ücretsiz Dene" ile kayıt olabilirsiniz.)

6. **Uygulamayı başlatın:**

   ```bash
   npm run dev
   ```

7. Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

## Kullanılabilir komutlar

| Komut               | Açıklama                                              |
| ------------------- | ------------------------------------------------------ |
| `npm run dev`        | Geliştirme sunucusunu başlatır                          |
| `npm run build`      | Üretim (production) derlemesi oluşturur                |
| `npm run start`      | Derlenmiş uygulamayı çalıştırır                         |
| `npm run lint`       | Kod kalitesi kontrolü yapar                             |
| `npm run db:migrate` | Veritabanı şemasını (migration) uygular                |
| `npm run db:seed`    | Demo veri oluşturur                                     |

## Proje yapısı (geliştiriciler için)

```
prisma/schema.prisma        Veritabanı modeli (Company, User, Contact, Product, Invoice, ...)
prisma/seed.ts               Demo veri betiği
src/app/                     Next.js sayfaları (App Router)
  ├─ giris/, kayit/           Kimlik doğrulama sayfaları
  └─ panel/                   Oturum gerektiren uygulama alanı
       ├─ cariler/            Cari hesaplar modülü
       ├─ urunler/            Ürün/hizmet modülü
       ├─ faturalar/          Fatura modülü
       ├─ kasa-banka/         Kasa/banka modülü
       ├─ raporlar/           Raporlar
       └─ ayarlar/            İşletme ayarları
src/lib/actions/              Sunucu tarafı işlemler (server actions)
src/lib/                      Kimlik doğrulama, Prisma istemcisi, yardımcı fonksiyonlar
src/components/               Yeniden kullanılabilir arayüz bileşenleri
src/middleware.ts             Oturum koruması (giriş yapılmadan /panel'e erişilemez)
```

## Notlar

- Varsayılan veritabanı **SQLite**'tır (`dev.db` dosyası, kurulum
  gerektirmez). Üretim ortamında daha fazla eşzamanlı kullanıcı için
  PostgreSQL gibi bir veritabanına geçmek isterseniz, `prisma/schema.prisma`
  içindeki `datasource` sağlayıcısını ve ilgili sürücü adaptörünü
  güncellemeniz yeterlidir.
- `.env` dosyasındaki `AUTH_SECRET` değeri oturum çerezlerini imzalamak için
  kullanılır; üretimde mutlaka uzun ve rastgele bir değerle değiştirin
  (`openssl rand -base64 32` ile üretebilirsiniz).
- Bu bir MVP (ilk sürüm) kapsamındadır. Teklif (proforma) yönetimi, e-Fatura
  entegrasyonu, çoklu kullanıcı yetkilendirmesi ve gelişmiş raporlama gibi
  özellikler sonraki sürümlerde eklenebilir.
