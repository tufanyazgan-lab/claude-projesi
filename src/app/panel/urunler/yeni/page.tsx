import { PageHeader } from "@/components/ui/PageHeader";
import { ProductForm } from "@/components/urunler/ProductForm";
import { createProductAction } from "@/lib/actions/products";
import { cardClass } from "@/lib/ui";

export default function YeniUrunPage() {
  return (
    <div>
      <PageHeader title="Yeni Ürün / Hizmet" />
      <div className={`${cardClass} max-w-2xl`}>
        <ProductForm action={createProductAction} cancelHref="/panel/urunler" />
      </div>
    </div>
  );
}
