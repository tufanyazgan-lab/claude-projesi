import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cancelInvoiceAction } from "@/lib/actions/invoices";
import { deleteTransactionAction } from "@/lib/actions/transactions";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  invoiceStatusColors,
  invoiceStatusLabels,
  invoiceTypeLabels,
  transactionKindLabels,
} from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { InvoicePaymentForm } from "@/components/faturalar/InvoicePaymentForm";
import { cardClass, secondaryButtonClass } from "@/lib/ui";

export default async function FaturaDetayPage({
  params,
}: PageProps<"/panel/faturalar/[id]">) {
  const { id } = await params;
  const session = await requireSession();

  const invoice = await prisma.invoice.findFirst({
    where: { id, companyId: session.companyId },
    include: {
      contact: true,
      lines: true,
      transactions: { orderBy: { date: "desc" } },
    },
  });
  if (!invoice) notFound();

  const accounts = await prisma.cashAccount.findMany({
    where: { companyId: session.companyId },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const remaining = Math.max(invoice.total - invoice.paidAmount, 0);
  const paymentKind = invoice.type === "SATIS" ? "TAHSILAT" : "ODEME";
  const canCancel = invoice.status !== "IPTAL" && invoice.transactions.length === 0;

  return (
    <div>
      <PageHeader
        title={invoice.number}
        description={invoiceTypeLabels[invoice.type]}
        action={
          <div className="flex items-center gap-2">
            <Badge className={invoiceStatusColors[invoice.status]}>
              {invoiceStatusLabels[invoice.status]}
            </Badge>
            {canCancel && (
              <DeleteButton
                action={cancelInvoiceAction.bind(null, invoice.id)}
                confirmMessage="Bu faturayı iptal etmek istediğinize emin misiniz?"
                label="Faturayı İptal Et"
              />
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className={cardClass}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <p className="text-muted">Cari</p>
                <Link
                  href={`/panel/cariler/${invoice.contactId}`}
                  className="font-medium text-brand-dark hover:underline"
                >
                  {invoice.contact.name}
                </Link>
              </div>
              <div>
                <p className="text-muted">Fatura Tarihi</p>
                <p className="font-medium">{formatDate(invoice.issueDate)}</p>
              </div>
              {invoice.dueDate && (
                <div>
                  <p className="text-muted">Vade Tarihi</p>
                  <p className="font-medium">{formatDate(invoice.dueDate)}</p>
                </div>
              )}
            </div>

            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-border bg-black/[0.02] text-left text-xs uppercase tracking-wide text-muted">
                    <th className="px-3 py-2 font-medium">Açıklama</th>
                    <th className="px-3 py-2 text-right font-medium">Miktar</th>
                    <th className="px-3 py-2 text-right font-medium">Birim Fiyat</th>
                    <th className="px-3 py-2 text-right font-medium">KDV</th>
                    <th className="px-3 py-2 text-right font-medium">Tutar</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.lines.map((line) => (
                    <tr key={line.id} className="border-b border-border last:border-0">
                      <td className="px-3 py-2">{line.description}</td>
                      <td className="px-3 py-2 text-right">{line.quantity}</td>
                      <td className="px-3 py-2 text-right">{formatCurrency(line.unitPrice)}</td>
                      <td className="px-3 py-2 text-right text-muted">%{line.vatRate}</td>
                      <td className="px-3 py-2 text-right font-medium">
                        {formatCurrency(line.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex justify-end">
              <dl className="w-full max-w-xs space-y-1 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">Ara Toplam</dt>
                  <dd>{formatCurrency(invoice.subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">KDV</dt>
                  <dd>{formatCurrency(invoice.vatTotal)}</dd>
                </div>
                <div className="flex justify-between border-t border-border pt-1 text-base font-semibold">
                  <dt>Genel Toplam</dt>
                  <dd>{formatCurrency(invoice.total)}</dd>
                </div>
                <div className="flex justify-between text-green-700">
                  <dt>Tahsil/Ödenen</dt>
                  <dd>{formatCurrency(invoice.paidAmount)}</dd>
                </div>
                <div className="flex justify-between font-medium">
                  <dt>Kalan</dt>
                  <dd>{formatCurrency(remaining)}</dd>
                </div>
              </dl>
            </div>

            {invoice.notes && (
              <p className="mt-4 rounded-md bg-black/[0.03] px-3 py-2 text-sm text-muted">
                {invoice.notes}
              </p>
            )}
          </div>

          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-semibold text-muted">
              {invoice.type === "SATIS" ? "Tahsilatlar" : "Ödemeler"}
            </h2>
            {invoice.transactions.length === 0 ? (
              <p className="text-sm text-muted">Henüz kayıt yok.</p>
            ) : (
              <ul className="divide-y divide-border">
                {invoice.transactions.map((t) => (
                  <li key={t.id} className="flex items-center justify-between py-2 text-sm">
                    <div>
                      <p className="font-medium">{transactionKindLabels[t.kind]}</p>
                      <p className="text-xs text-muted">
                        {formatDate(t.date)}
                        {t.description ? ` · ${t.description}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-medium">{formatCurrency(t.amount)}</span>
                      <DeleteButton
                        action={deleteTransactionAction.bind(
                          null,
                          t.id,
                          `/panel/faturalar/${invoice.id}`
                        )}
                        confirmMessage="Bu kaydı silmek istediğinize emin misiniz?"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {invoice.status !== "IPTAL" && remaining > 0 && (
            <div className={cardClass}>
              <h2 className="mb-3 text-sm font-semibold text-muted">
                {invoice.type === "SATIS" ? "Tahsilat Ekle" : "Ödeme Ekle"}
              </h2>
              <InvoicePaymentForm
                invoiceId={invoice.id}
                contactId={invoice.contactId}
                kind={paymentKind}
                accounts={accounts}
                remaining={remaining}
                todayIso={new Date().toISOString().slice(0, 10)}
              />
            </div>
          )}

          <Link href="/panel/faturalar" className={`${secondaryButtonClass} w-full`}>
            ← Fatura Listesine Dön
          </Link>
        </div>
      </div>
    </div>
  );
}
