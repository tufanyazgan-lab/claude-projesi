import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteCashAccountAction } from "@/lib/actions/cashAccounts";
import { deleteTransactionAction } from "@/lib/actions/transactions";
import { formatCurrency, formatDate } from "@/lib/format";
import { accountTypeLabels, transactionKindLabels } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { DeleteButton } from "@/components/ui/DeleteButton";
import { TransactionForm } from "@/components/kasa-banka/TransactionForm";
import { cardClass, secondaryButtonClass } from "@/lib/ui";

export default async function KasaBankaDetayPage({
  params,
}: PageProps<"/panel/kasa-banka/[id]">) {
  const { id } = await params;
  const session = await requireSession();

  const account = await prisma.cashAccount.findFirst({
    where: { id, companyId: session.companyId },
  });
  if (!account) notFound();

  const [transactions, contacts] = await Promise.all([
    prisma.transaction.findMany({
      where: { cashAccountId: account.id },
      include: { contact: { select: { name: true } }, invoice: { select: { number: true } } },
      orderBy: { date: "asc" },
    }),
    prisma.contact.findMany({
      where: { companyId: session.companyId },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  const rowsAscending = transactions.reduce<
    Array<(typeof transactions)[number] & { isInflow: boolean; balance: number }>
  >((acc, t) => {
    const isInflow = t.kind === "TAHSILAT" || t.kind === "GELIR";
    const previousBalance = acc.length > 0 ? acc[acc.length - 1].balance : account.openingBalance;
    acc.push({ ...t, isInflow, balance: previousBalance + (isInflow ? t.amount : -t.amount) });
    return acc;
  }, []);
  const running =
    rowsAscending.length > 0 ? rowsAscending[rowsAscending.length - 1].balance : account.openingBalance;
  const rows = [...rowsAscending].reverse();

  return (
    <div>
      <PageHeader
        title={account.name}
        description={accountTypeLabels[account.type]}
        action={
          <DeleteButton
            action={deleteCashAccountAction.bind(null, account.id)}
            confirmMessage={`${account.name} hesabını silmek istediğinize emin misiniz?`}
          />
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className={`${cardClass} mb-4 flex items-center justify-between`}>
            <span className="text-sm text-muted">Güncel Bakiye</span>
            <span className="text-2xl font-semibold">{formatCurrency(running)}</span>
          </div>

          {rows.length === 0 ? (
            <EmptyState title="Henüz hareket yok" description="Sağdaki formdan yeni bir hareket ekleyin." />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-border bg-card">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                    <th className="px-4 py-3 font-medium">Tarih</th>
                    <th className="px-4 py-3 font-medium">Tür</th>
                    <th className="px-4 py-3 font-medium">Açıklama</th>
                    <th className="px-4 py-3 text-right font-medium">Tutar</th>
                    <th className="px-4 py-3 text-right font-medium">Bakiye</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((t) => (
                    <tr key={t.id} className="border-b border-border last:border-0 hover:bg-black/[0.02]">
                      <td className="px-4 py-3 text-muted">{formatDate(t.date)}</td>
                      <td className="px-4 py-3">{transactionKindLabels[t.kind]}</td>
                      <td className="px-4 py-3">
                        <span>{t.description || "—"}</span>
                        {t.contact && (
                          <span className="ml-1 text-xs text-muted">({t.contact.name})</span>
                        )}
                        {t.invoice && (
                          <span className="ml-1 text-xs text-muted">· Fatura {t.invoice.number}</span>
                        )}
                      </td>
                      <td
                        className={`px-4 py-3 text-right font-medium ${
                          t.isInflow ? "text-green-700" : "text-red-700"
                        }`}
                      >
                        {t.isInflow ? "+" : "-"}
                        {formatCurrency(t.amount)}
                      </td>
                      <td className="px-4 py-3 text-right">{formatCurrency(t.balance)}</td>
                      <td className="px-4 py-3 text-right">
                        <DeleteButton
                          action={deleteTransactionAction.bind(
                            null,
                            t.id,
                            `/panel/kasa-banka/${account.id}`
                          )}
                          confirmMessage="Bu hareketi silmek istediğinize emin misiniz?"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-semibold text-muted">Yeni Hareket</h2>
            <TransactionForm
              cashAccountId={account.id}
              contacts={contacts}
              todayIso={new Date().toISOString().slice(0, 10)}
            />
          </div>
          <Link href="/panel/kasa-banka" className={`${secondaryButtonClass} w-full`}>
            ← Hesap Listesine Dön
          </Link>
        </div>
      </div>
    </div>
  );
}
