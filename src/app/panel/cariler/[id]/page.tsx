import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteContactAction } from "@/lib/actions/contacts";
import { formatCurrency, formatDate } from "@/lib/format";
import { contactTypeLabels, invoiceTypeLabels, transactionKindLabels } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { cardClass, primaryButtonClass, secondaryButtonClass } from "@/lib/ui";

export default async function CariDetayPage({
  params,
}: PageProps<"/panel/cariler/[id]">) {
  const { id } = await params;
  const session = await requireSession();

  const contact = await prisma.contact.findFirst({
    where: { id, companyId: session.companyId },
  });
  if (!contact) notFound();

  const [invoices, transactions] = await Promise.all([
    prisma.invoice.findMany({
      where: { contactId: contact.id, companyId: session.companyId, status: { not: "IPTAL" } },
      orderBy: { issueDate: "asc" },
    }),
    prisma.transaction.findMany({
      where: { contactId: contact.id, companyId: session.companyId },
      orderBy: { date: "asc" },
    }),
  ]);

  type Entry = {
    date: Date;
    label: string;
    effect: number;
    href?: string;
  };

  const entries: Entry[] = [
    ...invoices.map((inv) => ({
      date: inv.issueDate,
      label: `${invoiceTypeLabels[inv.type]} · ${inv.number}`,
      effect: inv.type === "SATIS" ? inv.total : -inv.total,
      href: `/panel/faturalar/${inv.id}`,
    })),
    ...transactions.map((t) => ({
      date: t.date,
      label: `${transactionKindLabels[t.kind]}${t.description ? " · " + t.description : ""}`,
      effect: t.kind === "TAHSILAT" ? -t.amount : t.kind === "ODEME" ? t.amount : 0,
    })),
  ].sort((a, b) => a.date.getTime() - b.date.getTime());

  const rows = entries.reduce<Array<Entry & { balance: number }>>((acc, entry) => {
    const previousBalance = acc.length > 0 ? acc[acc.length - 1].balance : contact.openingBalance;
    acc.push({ ...entry, balance: previousBalance + entry.effect });
    return acc;
  }, []);
  const running = rows.length > 0 ? rows[rows.length - 1].balance : contact.openingBalance;

  return (
    <div>
      <PageHeader
        title={contact.name}
        description={contactTypeLabels[contact.type]}
        action={
          <div className="flex gap-2">
            <Link href={`/panel/cariler/${contact.id}/duzenle`} className={secondaryButtonClass}>
              Düzenle
            </Link>
            <DeleteButton
              action={deleteContactAction.bind(null, contact.id)}
              confirmMessage={`${contact.name} adlı cari hesabı silmek istediğinize emin misiniz?`}
            />
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className={`${cardClass} lg:col-span-1`}>
          <h2 className="text-sm font-semibold text-muted">Cari Bilgileri</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Vergi No</dt>
              <dd>{contact.taxNumber || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Vergi Dairesi</dt>
              <dd>{contact.taxOffice || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Telefon</dt>
              <dd>{contact.phone || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">E-posta</dt>
              <dd>{contact.email || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Adres</dt>
              <dd className="text-right">{contact.address || "—"}</dd>
            </div>
          </dl>

          <div className="mt-5 rounded-lg bg-black/[0.03] px-4 py-3">
            <p className="text-xs text-muted">Güncel Bakiye</p>
            <p
              className={`text-xl font-semibold ${
                running > 0 ? "text-green-700" : running < 0 ? "text-red-700" : ""
              }`}
            >
              {formatCurrency(running)}
            </p>
            <p className="mt-1 text-xs text-muted">
              {running > 0
                ? "Cari size borçlu"
                : running < 0
                  ? "Cariye borçlusunuz"
                  : "Bakiye sıfır"}
            </p>
          </div>

          <Link
            href={`/panel/faturalar/yeni?cariId=${contact.id}`}
            className={`${primaryButtonClass} mt-4 w-full`}
          >
            + Fatura Kes
          </Link>
        </div>

        <div className="lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold text-muted">Hesap Ekstresi</h2>
          {rows.length === 0 ? (
            <EmptyState
              title="Henüz hareket yok"
              description="Bu cariye ait fatura, tahsilat veya ödeme bulunmuyor."
            />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full min-w-[520px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                    <th className="px-4 py-3 font-medium">Tarih</th>
                    <th className="px-4 py-3 font-medium">Açıklama</th>
                    <th className="px-4 py-3 text-right font-medium">Tutar</th>
                    <th className="px-4 py-3 text-right font-medium">Bakiye</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border bg-black/[0.02]">
                    <td className="px-4 py-2 text-muted" colSpan={3}>
                      Açılış Bakiyesi
                    </td>
                    <td className="px-4 py-2 text-right font-medium">
                      {formatCurrency(contact.openingBalance)}
                    </td>
                  </tr>
                  {rows.map((row, i) => (
                    <tr key={i} className="border-b border-border last:border-0 hover:bg-black/[0.02]">
                      <td className="px-4 py-3 text-muted">{formatDate(row.date)}</td>
                      <td className="px-4 py-3">
                        {row.href ? (
                          <Link href={row.href} className="text-brand-dark hover:underline">
                            {row.label}
                          </Link>
                        ) : (
                          row.label
                        )}
                      </td>
                      <td
                        className={`px-4 py-3 text-right ${
                          row.effect > 0 ? "text-green-700" : row.effect < 0 ? "text-red-700" : ""
                        }`}
                      >
                        {row.effect > 0 ? "+" : ""}
                        {formatCurrency(row.effect)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatCurrency(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
