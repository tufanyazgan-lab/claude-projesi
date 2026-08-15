"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/lib/actions/auth";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(registerAction, undefined);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="companyName" className={labelClass}>
          İşletme Adı
        </label>
        <input
          id="companyName"
          name="companyName"
          required
          placeholder="Örn. Yazgan Ticaret Ltd. Şti."
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="name" className={labelClass}>
          Ad Soyad
        </label>
        <input id="name" name="name" required className={inputClass} />
      </div>

      <div>
        <label htmlFor="email" className={labelClass}>
          E-posta
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="password" className={labelClass}>
            Şifre
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="passwordConfirm" className={labelClass}>
            Şifre (Tekrar)
          </label>
          <input
            id="passwordConfirm"
            name="passwordConfirm"
            type="password"
            required
            minLength={6}
            className={inputClass}
          />
        </div>
      </div>

      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
        {pending ? "Hesap oluşturuluyor..." : "Ücretsiz Hesap Oluştur"}
      </button>

      <p className="text-center text-sm text-muted">
        Zaten hesabınız var mı?{" "}
        <Link href="/giris" className="font-medium text-brand hover:underline">
          Giriş yapın
        </Link>
      </p>
    </form>
  );
}
