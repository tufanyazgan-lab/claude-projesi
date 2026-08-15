"use client";

import { useActionState } from "react";
import { createTransactionAction } from "@/lib/actions/transactions";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/ui";

export function InvoicePaymentForm({
  invoiceId,
  contactId,
  kind,
  accounts,
  remaining,
  todayIso,
}: {
  invoiceId: string;
  contactId: string;
  kind: "TAHSILAT" | "ODEME";
  accounts: { id: string; name: string }[];
  remaining: number;
  todayIso: string;
}) {
  const [state, formAction, pending] = useActionState(createTransactionAction, undefined);

  if (accounts.length === 0) {
    return (
      <p className="text-sm text-muted">
        Tahsilat/ödeme kaydetmek için önce bir kasa veya banka hesabı oluşturun.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-3">
      {state?.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="invoiceId" value={invoiceId} />
      <input type="hidden" name="contactId" value={contactId} />
      <input type="hidden" name="redirectTo" value={`/panel/faturalar/${invoiceId}`} />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Tutar</label>
          <input
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            required
            defaultValue={remaining > 0 ? remaining.toFixed(2) : undefined}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Tarih</label>
          <input name="date" type="date" required defaultValue={todayIso} className={inputClass} />
        </div>
        <div className="col-span-2">
          <label className={labelClass}>Kasa / Banka Hesabı</label>
          <select name="cashAccountId" required className={inputClass}>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-span-2">
          <label className={labelClass}>Açıklama (opsiyonel)</label>
          <input name="description" className={inputClass} />
        </div>
      </div>

      <button type="submit" disabled={pending} className={`${primaryButtonClass} w-full`}>
        {pending
          ? "Kaydediliyor..."
          : kind === "TAHSILAT"
            ? "Tahsilatı Kaydet"
            : "Ödemeyi Kaydet"}
      </button>
    </form>
  );
}
