import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./LoginForm";
import { cardClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Giriş Yap · Claude Muhasebe",
};

export default function GirisPage() {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            Claude <span className="text-brand">Muhasebe</span>
          </Link>
          <h1 className="mt-4 text-2xl font-semibold">Tekrar hoş geldiniz</h1>
          <p className="mt-1 text-sm text-muted">Hesabınıza giriş yapın.</p>
        </div>
        <div className={cardClass}>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
