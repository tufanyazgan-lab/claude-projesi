import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateNextInvoiceNumber } from "@/lib/accounting";
import { PageHeader } from "@/components/ui/PageHeader";
import { InvoiceForm } from "@/components/faturalar/InvoiceForm";
import { cardClass } from "@/lib/ui";

export default async function YeniFaturaPage({
  searchParams,
}: PageProps<"/panel/faturalar/yeni">) {
  const params = await searchParams;
  const type = params.tur === "ALIS" ? "ALIS" : "SATIS";
  const cariId = typeof params.cariId === "string" ? params.cariId : undefined;

  const session = await requireSession();

  const [contacts, products, suggestedNumber] = await Promise.all([
    prisma.contact.findMany({
      where: { companyId: session.companyId },
      orderBy: { name: "asc" },
      select: { id: true, name: true, type: true },
    }),
    prisma.product.findMany({
      where: { companyId: session.companyId },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        unit: true,
        salePrice: true,
        purchasePrice: true,
        vatRate: true,
      },
    }),
    generateNextInvoiceNumber(session.companyId, type),
  ]);

  return (
    <div>
      <PageHeader
        title={type === "SATIS" ? "Yeni Satış Faturası" : "Yeni Alış Faturası"}
        action={
          <div className="flex gap-2 rounded-md border border-border bg-card p-1 text-sm">
            <Link
              href="/panel/faturalar/yeni?tur=SATIS"
              className={`rounded px-3 py-1.5 font-medium ${
                type === "SATIS" ? "bg-brand text-white" : "text-muted hover:bg-black/5"
              }`}
            >
              Satış
            </Link>
            <Link
              href="/panel/faturalar/yeni?tur=ALIS"
              className={`rounded px-3 py-1.5 font-medium ${
                type === "ALIS" ? "bg-brand text-white" : "text-muted hover:bg-black/5"
              }`}
            >
              Alış
            </Link>
          </div>
        }
      />
      <div className={cardClass}>
        <InvoiceForm
          type={type}
          contacts={contacts}
          products={products}
          suggestedNumber={suggestedNumber}
          defaultContactId={cariId}
          todayIso={new Date().toISOString().slice(0, 10)}
        />
      </div>
    </div>
  );
}
