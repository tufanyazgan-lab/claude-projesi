"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createCashAccountAction } from "@/lib/actions/cashAccounts";
import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

export function AccountForm() {
  const [state, formAction, pending] = useActionState(createCashAccountAction, undefined);
  const [type, setType] = useState("KASA");

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="type" className={labelClass}>
          Hesap Türü
        </label>
        <select
          id="type"
          name="type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={inputClass}
        >
          <option value="KASA">Kasa</option>
          <option value="BANKA">Banka</option>
        </select>
      </div>

      <div>
        <label htmlFor="name" className={labelClass}>
          Hesap Adı
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder={type === "KASA" ? "Örn. Ana Kasa" : "Örn. İş Bankası Vadesiz"}
          className={inputClass}
        />
      </div>

      {type === "BANKA" && (
        <>
          <div>
            <label htmlFor="bankName" className={labelClass}>
              Banka Adı
            </label>
            <input id="bankName" name="bankName" className={inputClass} />
          </div>
          <div>
            <label htmlFor="iban" className={labelClass}>
              IBAN
            </label>
            <input id="iban" name="iban" className={inputClass} />
          </div>
        </>
      )}

      <div>
        <label htmlFor="openingBalance" className={labelClass}>
          Açılış Bakiyesi (₺)
        </label>
        <input
          id="openingBalance"
          name="openingBalance"
          type="number"
          step="0.01"
          defaultValue={0}
          className={inputClass}
        />
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Kaydediliyor..." : "Kaydet"}
        </button>
        <Link href="/panel/kasa-banka" className={secondaryButtonClass}>
          Vazgeç
        </Link>
      </div>
    </form>
  );
}
