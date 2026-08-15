"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import type { ActionState } from "@/lib/actions/auth";
import { inputClass, labelClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

type Product = {
  id: string;
  type: string;
  code: string | null;
  name: string;
  unit: string;
  salePrice: number;
  purchasePrice: number;
  vatRate: number;
  stockQuantity: number;
  criticalStock: number;
  trackStock: boolean;
};

export function ProductForm({
  action,
  product,
  cancelHref,
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  product?: Product;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const [type, setType] = useState(product?.type ?? "URUN");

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
            Ürün / Hizmet Adı
          </label>
          <input
            id="name"
            name="name"
            required
            defaultValue={product?.name}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="type" className={labelClass}>
            Tür
          </label>
          <select
            id="type"
            name="type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className={inputClass}
          >
            <option value="URUN">Ürün</option>
            <option value="HIZMET">Hizmet</option>
          </select>
        </div>

        <div>
          <label htmlFor="code" className={labelClass}>
            Stok Kodu (opsiyonel)
          </label>
          <input id="code" name="code" defaultValue={product?.code ?? ""} className={inputClass} />
        </div>
        <div>
          <label htmlFor="unit" className={labelClass}>
            Birim
          </label>
          <input
            id="unit"
            name="unit"
            defaultValue={product?.unit ?? "Adet"}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="salePrice" className={labelClass}>
            Satış Fiyatı (₺, KDV hariç)
          </label>
          <input
            id="salePrice"
            name="salePrice"
            type="number"
            step="0.01"
            min="0"
            required
            defaultValue={product?.salePrice ?? 0}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="purchasePrice" className={labelClass}>
            Alış Fiyatı (₺, KDV hariç)
          </label>
          <input
            id="purchasePrice"
            name="purchasePrice"
            type="number"
            step="0.01"
            min="0"
            defaultValue={product?.purchasePrice ?? 0}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="vatRate" className={labelClass}>
            KDV Oranı (%)
          </label>
          <input
            id="vatRate"
            name="vatRate"
            type="number"
            step="1"
            min="0"
            max="100"
            defaultValue={product?.vatRate ?? 20}
            className={inputClass}
          />
        </div>

        {type === "URUN" && (
          <div className="flex items-end gap-2 pb-2">
            <input
              id="trackStock"
              name="trackStock"
              type="checkbox"
              defaultChecked={product?.trackStock ?? true}
              className="h-4 w-4 rounded border-border text-brand focus:ring-brand"
            />
            <label htmlFor="trackStock" className="text-sm">
              Stok takibi yapılsın
            </label>
          </div>
        )}

        {type === "URUN" && (
          <>
            <div>
              <label htmlFor="stockQuantity" className={labelClass}>
                Stok Miktarı
              </label>
              <input
                id="stockQuantity"
                name="stockQuantity"
                type="number"
                step="0.01"
                defaultValue={product?.stockQuantity ?? 0}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="criticalStock" className={labelClass}>
                Kritik Stok Seviyesi
              </label>
              <input
                id="criticalStock"
                name="criticalStock"
                type="number"
                step="0.01"
                defaultValue={product?.criticalStock ?? 0}
                className={inputClass}
              />
            </div>
          </>
        )}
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
