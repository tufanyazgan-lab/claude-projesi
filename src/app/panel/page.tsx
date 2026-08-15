import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCashAccountBalances, getContactBalances } from "@/lib/accounting";
import { formatCurrency, formatDate } from "@/lib/format";
import { invoiceStatusColors, invoiceStatusLabels, transactionKindLabels } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { cardClass, primaryButtonClass } from "@/lib/ui";

export default async function PanelPage() {
  const session = await requireSession();
  const companyId = session.companyId;

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [contactBalances, cashBalances, recentTransactions, overdueInvoices, monthTransactions] =
    await Promise.all([
      getContactBalances(companyId),
      getCashAccountBalances(companyId),
      prisma.transaction.findMany({
        where: { companyId },
        include: { contact: { select: { name: true } } },
        orderBy: { date: "desc" },
        take: 5,
      }),
      prisma.invoice.findMany({
        where: {
          companyId,
          status: { in: ["KESILDI", "KISMI_ODENDI"] },
          dueDate: { lt: now },
        },
        include: { contact: { select: { name: true } } },
        orderBy: { dueDate: "asc" },
        take: 5,
      }),
      prisma.transaction.findMany({
        where: { companyId, date: { gte: startOfMonth, lt: startOfNextMonth } },
        select: { kind: true, amount: true },
      }),
    ]);

  const totalReceivable = Object.values(contactBalances)
    .filter((b) => b > 0)
    .reduce((sum, b) => sum + b, 0);
  const totalPayable = Object.values(contactBalances)
    .filter((b) => b < 0)
    .reduce((sum, b) => sum + Math.abs(b), 0);
  const totalCash = Object.values(cashBalances).reduce((sum, b) => sum + b, 0);

  const monthIncome = monthTransactions
    .filter((t) => t.kind === "TAHSILAT" || t.kind === "GELIR")
    .reduce((sum, t) => sum + t.amount, 0);
  const monthExpense = monthTransactions
    .filter((t) => t.kind === "ODEME" || t.kind === "GIDER")
    .reduce((sum, t) => sum + t.amount, 0);

  const stats = [
    { label: "Toplam Alacak", value: totalReceivable, tone: "text-green-700" },
    { label: "Toplam Borç", value: totalPayable, tone: "text-red-700" },
    { label: "Kasa & Banka Bakiyesi", value: totalCash, tone: "text-foreground" },
    {
      label: "Bu Ay Net (Gelir - Gider)",
      value: monthIncome - monthExpense,
      tone: monthIncome - monthExpense >= 0 ? "text-green-700" : "text-red-700",
    },
  ];

  return (
    <div>
      <PageHeader
        title="Panel"
        description="İşletmenizin genel durumuna hızlıca göz atın."
        action={
          <div className="flex gap-2">
            <Link href="/panel/faturalar/yeni?tur=SATIS" className={primaryButtonClass}>
              + Satış Faturası
            </Link>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className={cardClass}>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {stat.label}
            </p>
            <p className={`mt-2 text-2xl font-semibold ${stat.tone}`}>
              {formatCurrency(stat.value)}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className={cardClass}>
          <h2 className="mb-3 text-sm font-semibold text-muted">Son İşlemler</h2>
          {recentTransactions.length === 0 ? (
            <p className="text-sm text-muted">Henüz işlem yok.</p>
          ) : (
            <ul className="divide-y divide-border">
              {recentTransactions.map((t) => {
                const isInflow = t.kind === "TAHSILAT" || t.kind === "GELIR";
                return (
                  <li key={t.id} className="flex items-center justify-between py-2 text-sm">
                    <div>
                      <p className="font-medium">
                        {transactionKindLabels[t.kind]}
                        {t.contact ? ` · ${t.contact.name}` : ""}
                      </p>
                      <p className="text-xs text-muted">{formatDate(t.date)}</p>
                    </div>
                    <span className={isInflow ? "text-green-700" : "text-red-700"}>
                      {isInflow ? "+" : "-"}
                      {formatCurrency(t.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={cardClass}>
          <h2 className="mb-3 text-sm font-semibold text-muted">Vadesi Geçmiş Faturalar</h2>
          {overdueInvoices.length === 0 ? (
            <p className="text-sm text-muted">Vadesi geçmiş fatura bulunmuyor.</p>
          ) : (
            <ul className="divide-y divide-border">
              {overdueInvoices.map((invoice) => (
                <li key={invoice.id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <Link
                      href={`/panel/faturalar/${invoice.id}`}
                      className="font-medium text-brand-dark hover:underline"
                    >
                      {invoice.number}
                    </Link>
                    <p className="text-xs text-muted">
                      {invoice.contact.name} · Vade: {invoice.dueDate ? formatDate(invoice.dueDate) : "—"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{formatCurrency(invoice.total)}</span>
                    <Badge className={invoiceStatusColors[invoice.status]}>
                      {invoiceStatusLabels[invoice.status]}
                    </Badge>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
