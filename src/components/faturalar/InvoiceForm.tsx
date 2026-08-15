"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import type { ActionState } from "@/lib/actions/auth";
import { createInvoiceAction } from "@/lib/actions/invoices";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/lib/ui";
import { formatCurrency } from "@/lib/format";

type Contact = { id: string; name: string; type: string };
type Product = {
  id: string;
  name: string;
  unit: string;
  salePrice: number;
  purchasePrice: number;
  vatRate: number;
};

type Line = {
  productId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
};

function emptyLine(): Line {
  return { productId: "", description: "", quantity: 1, unitPrice: 0, vatRate: 20 };
}

export function InvoiceForm({
  type,
  contacts,
  products,
  suggestedNumber,
  defaultContactId,
  todayIso,
}: {
  type: "SATIS" | "ALIS";
  contacts: Contact[];
  products: Product[];
  suggestedNumber: string;
  defaultContactId?: string;
  todayIso: string;
}) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    createInvoiceAction,
    undefined
  );
  const [lines, setLines] = useState<Line[]>([emptyLine()]);
  const [contactId, setContactId] = useState(defaultContactId ?? "");

  const relevantContacts = useMemo(
    () =>
      contacts.filter((c) =>
        type === "SATIS"
          ? c.type === "MUSTERI" || c.type === "HER_IKISI"
          : c.type === "TEDARIKCI" || c.type === "HER_IKISI"
      ),
    [contacts, type]
  );

  function updateLine(index: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  function handleProductSelect(index: number, productId: string) {
    const product = products.find((p) => p.id === productId);
    if (!product) {
      updateLine(index, { productId: "" });
      return;
    }
    updateLine(index, {
      productId,
      description: product.name,
      unitPrice: type === "SATIS" ? product.salePrice : product.purchasePrice,
      vatRate: product.vatRate,
    });
  }

  const totals = useMemo(() => {
    let subtotal = 0;
    let vatTotal = 0;
    for (const l of lines) {
      const net = (Number(l.quantity) || 0) * (Number(l.unitPrice) || 0);
      subtotal += net;
      vatTotal += net * ((Number(l.vatRate) || 0) / 100);
    }
    return { subtotal, vatTotal, total: subtotal + vatTotal };
  }, [lines]);

  return (
    <form action={formAction} className="space-y-6">
      {state?.error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="linesJson" value={JSON.stringify(lines)} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label htmlFor="contactId" className={labelClass}>
            {type === "SATIS" ? "Müşteri" : "Tedarikçi"}
          </label>
          <select
            id="contactId"
            name="contactId"
            required
            value={contactId}
            onChange={(e) => setContactId(e.target.value)}
            className={inputClass}
          >
            <option value="">Seçiniz...</option>
            {relevantContacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {relevantContacts.length === 0 && (
            <p className="mt-1 text-xs text-muted">
              Önce{" "}
              <Link href="/panel/cariler/yeni" className="text-brand-dark hover:underline">
                bir cari hesap
              </Link>{" "}
              eklemelisiniz.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="number" className={labelClass}>
            Fatura No
          </label>
          <input
            id="number"
            name="number"
            required
            defaultValue={suggestedNumber}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="issueDate" className={labelClass}>
            Fatura Tarihi
          </label>
          <input
            id="issueDate"
            name="issueDate"
            type="date"
            required
            defaultValue={todayIso}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="dueDate" className={labelClass}>
            Vade Tarihi (opsiyonel)
          </label>
          <input id="dueDate" name="dueDate" type="date" className={inputClass} />
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className={labelClass}>Fatura Kalemleri</h2>
          <button
            type="button"
            onClick={() => setLines((prev) => [...prev, emptyLine()])}
            className={secondaryButtonClass}
          >
            + Kalem Ekle
          </button>
        </div>

        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border bg-black/[0.02] text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-3 py-2 font-medium">Ürün/Hizmet</th>
                <th className="px-3 py-2 font-medium">Açıklama</th>
                <th className="w-24 px-3 py-2 font-medium">Miktar</th>
                <th className="w-32 px-3 py-2 font-medium">Birim Fiyat</th>
                <th className="w-24 px-3 py-2 font-medium">KDV %</th>
                <th className="w-32 px-3 py-2 text-right font-medium">Tutar</th>
                <th className="w-10 px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {lines.map((line, index) => {
                const net = (Number(line.quantity) || 0) * (Number(line.unitPrice) || 0);
                return (
                  <tr key={index} className="border-b border-border last:border-0">
                    <td className="px-3 py-2">
                      <select
                        value={line.productId}
                        onChange={(e) => handleProductSelect(index, e.target.value)}
                        className={inputClass}
                      >
                        <option value="">Serbest kalem</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <input
                        value={line.description}
                        onChange={(e) => updateLine(index, { description: e.target.value })}
                        required
                        className={inputClass}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={line.quantity}
                        onChange={(e) =>
                          updateLine(index, { quantity: Number(e.target.value) })
                        }
                        className={inputClass}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={line.unitPrice}
                        onChange={(e) =>
                          updateLine(index, { unitPrice: Number(e.target.value) })
                        }
                        className={inputClass}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        step="1"
                        min="0"
                        max="100"
                        value={line.vatRate}
                        onChange={(e) =>
                          updateLine(index, { vatRate: Number(e.target.value) })
                        }
                        className={inputClass}
                      />
                    </td>
                    <td className="px-3 py-2 text-right font-medium">
                      {formatCurrency(net)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {lines.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setLines((prev) => prev.filter((_, i) => i !== index))
                          }
                          className="text-red-600 hover:text-red-800"
                          aria-label="Kalemi kaldır"
                        >
                          ✕
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex justify-end">
        <dl className="w-full max-w-xs space-y-1 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Ara Toplam</dt>
            <dd>{formatCurrency(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">KDV</dt>
            <dd>{formatCurrency(totals.vatTotal)}</dd>
          </div>
          <div className="flex justify-between border-t border-border pt-1 text-base font-semibold">
            <dt>Genel Toplam</dt>
            <dd>{formatCurrency(totals.total)}</dd>
          </div>
        </dl>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>
          Notlar
        </label>
        <textarea id="notes" name="notes" rows={2} className={inputClass} />
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "Kaydediliyor..." : "Faturayı Kaydet"}
        </button>
        <Link href="/panel/faturalar" className={secondaryButtonClass}>
          Vazgeç
        </Link>
      </div>
    </form>
  );
}
