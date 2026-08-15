import Link from "next/link";

const features = [
  {
    title: "Fatura",
    description:
      "Satış ve alış faturalarınızı kolayca oluşturun, KDV'yi otomatik hesaplayın.",
  },
  {
    title: "Cari Hesaplar",
    description:
      "Müşteri ve tedarikçilerinizin bakiyelerini ve hesap ekstrelerini tek yerden takip edin.",
  },
  {
    title: "Stok Takibi",
    description:
      "Ürün ve hizmetlerinizi tanımlayın, fatura kesildikçe stoklar otomatik güncellensin.",
  },
  {
    title: "Kasa & Banka",
    description:
      "Tahsilat ve ödemelerinizi kaydedin, kasa/banka bakiyenizi anlık görün.",
  },
  {
    title: "Raporlar",
    description:
      "Gelir-gider özeti ve cari bakiye raporlarıyla işletmenizin nabzını tutun.",
  },
  {
    title: "Kiralık Kullanım",
    description:
      "Kurulum yok, sunucu yok. Kayıt olun, tarayıcınızdan hemen kullanmaya başlayın.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="border-b border-border bg-card/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-lg font-semibold tracking-tight">
            Claude <span className="text-brand">Muhasebe</span>
          </span>
          <nav className="flex items-center gap-3">
            <Link
              href="/giris"
              className="rounded-md px-4 py-2 text-sm font-medium text-foreground hover:bg-black/5"
            >
              Giriş Yap
            </Link>
            <Link
              href="/kayit"
              className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
            >
              Ücretsiz Dene
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 py-20 text-center">
          <h1 className="mx-auto max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
            İşletmenizin ön muhasebesini{" "}
            <span className="text-brand">tek panelden</span> yönetin
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-muted">
            Claude Muhasebe; fatura, cari hesap, stok ve kasa/banka
            takibinizi tek bir yerden, kurulum gerektirmeden yönetmenizi
            sağlayan bulut tabanlı bir ön muhasebe programıdır. Hiç kod
            bilmenize gerek yok, sadece kayıt olun ve başlayın.
          </p>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Link
              href="/kayit"
              className="rounded-md bg-brand px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark"
            >
              Hemen Ücretsiz Başlayın
            </Link>
            <Link
              href="/giris"
              className="rounded-md border border-border px-6 py-3 text-sm font-semibold hover:bg-black/5"
            >
              Hesabım Var, Giriş Yap
            </Link>
          </div>
        </section>

        <section className="border-t border-border bg-card">
          <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-border p-6"
              >
                <h3 className="text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm text-muted">{f.description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center text-sm text-muted">
        © {new Date().getFullYear()} Claude Muhasebe
      </footer>
    </div>
  );
}
