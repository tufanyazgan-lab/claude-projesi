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
ve [Prisma](https://www.prisma.io) (PostgreSQL) ile geliştirilmiştir.

## Kod bilginiz olmasa bile: canlı bir demo linki nasıl alınır? (Vercel)

En kolay yol, projeyi ücretsiz [Vercel](https://vercel.com) servisine
bağlamaktır. Tamamen tıklamayla yapılır, terminal/kod bilgisi gerekmez.

1. [vercel.com](https://vercel.com) adresine gidin, **"Sign Up"** ile GitHub
   hesabınızla ücretsiz kayıt olun (kredi kartı istemez).
2. Giriş yaptıktan sonra **"Add New..." → "Project"** seçin.
3. GitHub hesabınızı bağlayın ve `claude-projesi` reposunu seçip **Import**
   deyin.
4. **Branch** olarak `claude/claude-muhasebe-web-app-vlkx9d` seçin (repo
   ayarlarında ana branch olarak da işaretleyebilirsiniz).
5. Deploy ekranında durup henüz **Deploy** butonuna basmayın — önce bir
   veritabanı bağlamamız gerekiyor:
   - Aynı ekranda veya proje oluşturduktan sonra **"Storage"** sekmesine
     gidin, **"Create Database" → Postgres** (Neon) seçin, ücretsiz plan ile
     oluşturun ve projenize bağlayın. Bu işlem `DATABASE_URL` ortam
     değişkenini otomatik olarak ekler.
6. **Environment Variables** (ortam değişkenleri) kısmına şunu ekleyin:
   - `AUTH_SECRET` → rastgele, uzun bir metin (örn. 32+ karakter; istediğiniz
     herhangi bir karışık metni yazabilirsiniz)
7. **Deploy** butonuna basın. Birkaç dakika içinde işletmenize özel,
   paylaşılabilir bir link (`https://....vercel.app`) oluşacaktır.
8. Veritabanı tablolarını oluşturmak için, deploy tamamlandıktan sonra Vercel
   projenizin **Settings → Environment Variables**'dan `DATABASE_URL`
   değerini kopyalayıp bilgisayarınızda (veya bu depoyu klonladığınız
   herhangi bir yerde) şu komutu bir kere çalıştırın:

   ```bash
   DATABASE_URL="<vercel'den kopyaladığınız değer>" npx prisma migrate deploy
   ```

   İsterseniz demo veriyle denemek için aynı şekilde:

   ```bash
   DATABASE_URL="<vercel'den kopyaladığınız değer>" npm run db:seed
   ```

Bu adımlardan sonra linke giren herkes "Ücretsiz Dene" ile kayıt olup
uygulamayı gerçek anlamda kullanabilir.

## Yerelde (bilgisayarınızda) çalıştırmak isterseniz

1. **Node.js** (18+) ve bir **PostgreSQL** veritabanı gerekir (yerelde kurulu
   bir PostgreSQL ya da [Neon](https://neon.tech)/[Supabase](https://supabase.com)
   gibi ücretsiz bulut veritabanlarından biri olabilir).
2. Bağımlılıkları kurun:

   ```bash
   npm install
   ```

3. `.env.example` dosyasını `.env` olarak kopyalayıp içindeki
   `DATABASE_URL` değerini kendi veritabanınıza göre düzenleyin.
4. Veritabanı şemasını oluşturun:

   ```bash
   npx prisma migrate deploy
   ```

5. *(Opsiyonel)* Demo veri ile deneyin:

   ```bash
   npm run db:seed
   ```

   Bu komut sonrasında `demo@example.com` / `demo1234` bilgileriyle giriş
   yapabilirsiniz.

6. Uygulamayı başlatın:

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

- Veritabanı **PostgreSQL**'dir; Vercel + Neon (ücretsiz plan) ile üretim
  ortamı için hazırdır.
- `.env` dosyasındaki `AUTH_SECRET` değeri oturum çerezlerini imzalamak için
  kullanılır; üretimde mutlaka uzun ve rastgele bir değerle değiştirin
  (`openssl rand -base64 32` ile üretebilirsiniz).
- Bu bir MVP (ilk sürüm) kapsamındadır. Teklif (proforma) yönetimi, e-Fatura
  entegrasyonu, çoklu kullanıcı yetkilendirmesi ve gelişmiş raporlama gibi
  özellikler sonraki sürümlerde eklenebilir.
