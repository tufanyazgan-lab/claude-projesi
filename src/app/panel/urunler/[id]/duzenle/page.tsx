import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProductForm } from "@/components/urunler/ProductForm";
import { updateProductAction } from "@/lib/actions/products";
import { cardClass } from "@/lib/ui";

export default async function UrunDuzenlePage({
  params,
}: PageProps<"/panel/urunler/[id]/duzenle">) {
  const { id } = await params;
  const session = await requireSession();
  const product = await prisma.product.findFirst({
    where: { id, companyId: session.companyId },
  });
  if (!product) notFound();

  const boundAction = updateProductAction.bind(null, product.id);

  return (
    <div>
      <PageHeader title={`${product.name} - Düzenle`} />
      <div className={`${cardClass} max-w-2xl`}>
        <ProductForm action={boundAction} product={product} cancelHref="/panel/urunler" />
      </div>
    </div>
  );
}
