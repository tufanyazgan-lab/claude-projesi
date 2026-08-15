"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/actions/auth";
import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";
import Link from "next/link";

type Contact = {
  id: string;
  type: string;
  name: string;
  taxNumber: string | null;
  taxOffice: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  openingBalance: number;
  notes: string | null;
};

export function ContactForm({
  action,
  contact,
  cancelHref,
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  contact?: Contact;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>
            Cari Adı / Unvan
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={contact?.name}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="type" className={labelClass}>
            Cari Türü
          </label>
          <select
            id="type"
            name="type"
            defaultValue={contact?.type ?? "MUSTERI"}
            className={inputClass}
          >
            <option value="MUSTERI">Müşteri</option>
            <option value="TEDARIKCI">Tedarikçi</option>
            <option value="HER_IKISI">Müşteri &amp; Tedarikçi</option>
          </select>
        </div>

        <div>
          <label htmlFor="taxNumber" className={labelClass}>
            Vergi No / TCKN
          </label>
          <input
            id="taxNumber"
            name="taxNumber"
            defaultValue={contact?.taxNumber ?? ""}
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
            defaultValue={contact?.taxOffice ?? ""}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="phone" className={labelClass}>
            Telefon
          </label>
          <input
            id="phone"
            name="phone"
            defaultValue={contact?.phone ?? ""}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            E-posta
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={contact?.email ?? ""}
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
            defaultValue={contact?.address ?? ""}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="openingBalance" className={labelClass}>
            Açılış Bakiyesi (₺)
          </label>
          <input
            id="openingBalance"
            name="openingBalance"
            type="number"
            step="0.01"
            defaultValue={contact?.openingBalance ?? 0}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-muted">
            Pozitif değer cariye alacağınızı, negatif değer cariye borcunuzu ifade eder.
          </p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="notes" className={labelClass}>
            Notlar
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={2}
            defaultValue={contact?.notes ?? ""}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Kaydediliyor..." : "Kaydet"}
        </button>
        <Link href={cancelHref} className={secondaryButtonClass}>
          Vazgeç
        </Link>
      </div>
    </form>
  );
}
