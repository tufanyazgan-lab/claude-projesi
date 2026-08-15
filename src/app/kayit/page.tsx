import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "./RegisterForm";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Kayıt Ol · Claude Muhasebe",
};

export default function KayitPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Claude <span className="text-brand">Muhasebe</span>
          </Link>
          <h1 className="mt-4 text-2xl font-semibold">İşletmenizi kaydedin</h1>
          <p className="mt-1 text-sm text-muted">
            14 gün ücretsiz deneme ile hemen başlayın, kredi kartı gerekmez.
          </p>
        </div>
        <div className={cardClass}>
          <RegisterForm />
        </div>
      </div>
    </div>
  );
}
