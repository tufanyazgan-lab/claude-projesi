import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { invoiceStatusColors, invoiceStatusLabels, invoiceTypeLabels } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { primaryButtonClass } from "@/lib/ui";

export default async function FaturalarPage({
  searchParams,
}: PageProps<"/panel/faturalar">) {
  const params = await searchParams;
  const filter = params.tur === "SATIS" || params.tur === "ALIS" ? params.tur : undefined;

  const session = await requireSession();
  const invoices = await prisma.invoice.findMany({
    where: { companyId: session.companyId, ...(filter ? { type: filter } : {}) },
    include: { contact: { select: { name: true } } },
    orderBy: { issueDate: "desc" },
  });

  const tabs: { label: string; href: string; active: boolean }[] = [
    { label: "Tümü", href: "/panel/faturalar", active: !filter },
    { label: "Satış", href: "/panel/faturalar?tur=SATIS", active: filter === "SATIS" },
    { label: "Alış", href: "/panel/faturalar?tur=ALIS", active: filter === "ALIS" },
  ];

  return (
    <div>
      <PageHeader
        title="Faturalar"
        description="Satış ve alış faturalarınızı görüntüleyin."
        action={
          <div className="flex gap-2">
            <Link href="/panel/faturalar/yeni?tur=SATIS" className={primaryButtonClass}>
              + Satış Faturası
            </Link>
            <Link
              href="/panel/faturalar/yeni?tur=ALIS"
              className="inline-flex items-center justify-center rounded-md border border-border bg-white px-4 py-2 text-sm font-semibold hover:bg-black/5"
            >
              + Alış Faturası
            </Link>
          </div>
        }
      />

      <div className="mb-4 flex gap-2 border-b border-border">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            className={`border-b-2 px-3 py-2 text-sm font-medium ${
              tab.active
                ? "border-brand text-brand-dark"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {invoices.length === 0 ? (
        <EmptyState
          title="Fatura bulunamadı"
          description="Yeni bir satış veya alış faturası oluşturarak başlayın."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">No</th>
                <th className="px-4 py-3 font-medium">Tür</th>
                <th className="px-4 py-3 font-medium">Cari</th>
                <th className="px-4 py-3 font-medium">Tarih</th>
                <th className="px-4 py-3 text-right font-medium">Tutar</th>
                <th className="px-4 py-3 font-medium">Durum</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id} className="border-b border-border last:border-0 hover:bg-black/[0.02]">
                  <td className="px-4 py-3">
                    <Link
                      href={`/panel/faturalar/${invoice.id}`}
                      className="font-medium text-brand-dark hover:underline"
                    >
                      {invoice.number}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-muted">{invoiceTypeLabels[invoice.type]}</td>
                  <td className="px-4 py-3">{invoice.contact.name}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(invoice.issueDate)}</td>
                  <td className="px-4 py-3 text-right font-medium">
                    {formatCurrency(invoice.total)}
                  </td>
                  <td className="px-4 py-3">
                    <Badge className={invoiceStatusColors[invoice.status]}>
                      {invoiceStatusLabels[invoice.status]}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
