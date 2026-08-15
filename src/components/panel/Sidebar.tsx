"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/panel", label: "Panel", exact: true },
  { href: "/panel/cariler", label: "Cari Hesaplar" },
  { href: "/panel/urunler", label: "Ürün / Hizmet" },
  { href: "/panel/faturalar", label: "Faturalar" },
  { href: "/panel/kasa-banka", label: "Kasa & Banka" },
  { href: "/panel/raporlar", label: "Raporlar" },
  { href: "/panel/ayarlar", label: "Ayarlar" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 border-r border-border bg-card sm:flex sm:flex-col">
      <div className="border-b border-border px-5 py-4">
        <Link href="/panel" className="text-base font-semibold tracking-tight">
          Claude <span className="text-brand">Muhasebe</span>
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-brand/10 text-brand-dark"
                  : "text-foreground hover:bg-black/5"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
