"use client";

import { useActionState } from "react";
import { updateCompanyAction } from "@/lib/actions/company";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

type Company = {
  name: string;
  taxNumber: string | null;
  taxOffice: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
};

export function CompanyForm({ company }: { company: Company }) {
  const [state, formAction, pending] = useActionState(updateCompanyAction, undefined);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      {state?.success && (
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
          Bilgiler kaydedildi.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="name" className={labelClass}>
            İşletme Adı
          </label>
          <input id="name" name="name" required defaultValue={company.name} className={inputClass} />
        </div>
        <div>
          <label htmlFor="taxNumber" className={labelClass}>
            Vergi No
          </label>
          <input
            id="taxNumber"
            name="taxNumber"
            defaultValue={company.taxNumber ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="taxOffice" className={labelClass}>
            Vergi Dairesi
          </label>
          <input
            id="taxOffice"
            name="taxOffice"
            defaultValue={company.taxOffice ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            Telefon
          </label>
          <input id="phone" name="phone" defaultValue={company.phone ?? ""} className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            E-posta
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={company.email ?? ""}
            className={inputClass}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="address" className={labelClass}>
            Adres
          </label>
          <textarea
            id="address"
            name="address"
            rows={2}
            defaultValue={company.address ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <button type="submit" disabled={pending} className={primaryButtonClass}>
        {pending ? "Kaydediliyor..." : "Bilgileri Kaydet"}
      </button>
    </form>
  );
}
