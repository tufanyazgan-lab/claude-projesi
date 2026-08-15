import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/format";
import { productTypeLabels } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { deleteProductAction } from "@/lib/actions/products";
import { primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

export default async function UrunlerPage() {
  const session = await requireSession();
  const products = await prisma.product.findMany({
    where: { companyId: session.companyId },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <PageHeader
        title="Ürün / Hizmet"
        description="Ürün ve hizmet kataloğunuzu, stok seviyelerinizi yönetin."
        action={
          <Link href="/panel/urunler/yeni" className={primaryButtonClass}>
            + Yeni Ürün/Hizmet
          </Link>
        }
      />

      {products.length === 0 ? (
        <EmptyState
          title="Henüz ürün veya hizmet eklenmedi"
          description="Faturalarda kullanmak üzere ürün ya da hizmet ekleyin."
          action={
            <Link href="/panel/urunler/yeni" className={primaryButtonClass}>
              + Yeni Ekle
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Ad</th>
                <th className="px-4 py-3 font-medium">Tür</th>
                <th className="px-4 py-3 text-right font-medium">Satış Fiyatı</th>
                <th className="px-4 py-3 text-right font-medium">KDV</th>
                <th className="px-4 py-3 text-right font-medium">Stok</th>
                <th className="px-4 py-3 font-medium" />
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const lowStock =
                  product.type === "URUN" &&
                  product.trackStock &&
                  product.stockQuantity <= product.criticalStock;
                return (
                  <tr key={product.id} className="border-b border-border last:border-0 hover:bg-black/[0.02]">
                    <td className="px-4 py-3">
                      <p className="font-medium">{product.name}</p>
                      {product.code && (
                        <p className="text-xs text-muted">Kod: {product.code}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted">{productTypeLabels[product.type]}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(product.salePrice)}</td>
                    <td className="px-4 py-3 text-right text-muted">%{product.vatRate}</td>
                    <td className="px-4 py-3 text-right">
                      {product.type === "URUN" && product.trackStock ? (
                        <span className="inline-flex items-center gap-2">
                          {product.stockQuantity} {product.unit}
                          {lowStock && (
                            <Badge className="bg-red-100 text-red-700">Kritik</Badge>
                          )}
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/panel/urunler/${product.id}/duzenle`}
                          className={secondaryButtonClass}
                        >
                          Düzenle
                        </Link>
                        <DeleteButton
                          action={deleteProductAction.bind(null, product.id)}
                          confirmMessage={`${product.name} silinsin mi?`}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
