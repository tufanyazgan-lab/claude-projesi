"use client";

import { useActionState, useState } from "react";
import { createTransactionAction } from "@/lib/actions/transactions";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function TransactionForm({
  cashAccountId,
  contacts,
  todayIso,
}: {
  cashAccountId: string;
  contacts: { id: string; name: string }[];
  todayIso: string;
}) {
  const [state, formAction, pending] = useActionState(createTransactionAction, undefined);
  const [kind, setKind] = useState("GELIR");
  const needsContact = kind === "TAHSILAT" || kind === "ODEME";

  return (
    <form action={formAction} className="space-y-3">
      {state?.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <input type="hidden" name="cashAccountId" value={cashAccountId} />
      <input type="hidden" name="redirectTo" value={`/panel/kasa-banka/${cashAccountId}`} />

      <div>
        <label className={labelClass}>Hareket Türü</label>
        <select
          name="kind"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
          className={inputClass}
        >
          <option value="GELIR">Diğer Gelir</option>
          <option value="GIDER">Diğer Gider</option>
          <option value="TAHSILAT">Tahsilat (Cariden)</option>
          <option value="ODEME">Ödeme (Cariye)</option>
        </select>
      </div>

      {needsContact && (
        <div>
          <label className={labelClass}>Cari Hesap</label>
          <select name="contactId" className={inputClass}>
            <option value="">Seçiniz (opsiyonel)</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Tutar</label>
          <input
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Tarih</label>
          <input name="date" type="date" required defaultValue={todayIso} className={inputClass} />
        </div>
      </div>

      <div>
        <label className={labelClass}>Kategori (opsiyonel)</label>
        <input name="category" placeholder="Örn. Kira, Elektrik, Maaş" className={inputClass} />
      </div>

      <div>
        <label className={labelClass}>Açıklama (opsiyonel)</label>
        <input name="description" className={inputClass} />
      </div>

      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
        {pending ? "Kaydediliyor..." : "Hareketi Kaydet"}
      </button>
    </form>
  );
}
