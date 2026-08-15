"use client";

import { useRouter, usePathname } from "next/navigation";

const navItems = [
  { href: "/panel", label: "Panel" },
  { href: "/panel/cariler", label: "Cari Hesaplar" },
  { href: "/panel/urunler", label: "Ürün / Hizmet" },
  { href: "/panel/faturalar", label: "Faturalar" },
  { href: "/panel/kasa-banka", label: "Kasa & Banka" },
  { href: "/panel/raporlar", label: "Raporlar" },
  { href: "/panel/ayarlar", label: "Ayarlar" },
];

export function MobileNav() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <select
      aria-label="Sayfa seç"
      className="rounded-md border border-border bg-white px-2 py-1.5 text-sm sm:hidden"
      value={pathname}
      onChange={(e) => router.push(e.target.value)}
    >
      {navItems.map((item) => (
        <option key={item.href} value={item.href}>
          {item.label}
        </option>
      ))}
    </select>
  );
}
