import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCashAccountBalances } from "@/lib/accounting";
import { formatCurrency } from "@/lib/format";
import { accountTypeLabels } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { primaryButtonClass, cardClass } from "@/lib/ui";

export default async function KasaBankaPage() {
  const session = await requireSession();
  const [accounts, balances] = await Promise.all([
    prisma.cashAccount.findMany({
      where: { companyId: session.companyId },
      orderBy: { createdAt: "asc" },
    }),
    getCashAccountBalances(session.companyId),
  ]);

  const total = Object.values(balances).reduce((sum, b) => sum + b, 0);

  return (
    <div>
      <PageHeader
        title="Kasa & Banka"
        description="Nakit ve banka hesaplarınızın bakiyelerini takip edin."
        action={
          <Link href="/panel/kasa-banka/yeni" className={primaryButtonClass}>
            + Yeni Hesap
          </Link>
        }
      />

      {accounts.length === 0 ? (
        <EmptyState
          title="Henüz kasa veya banka hesabı yok"
          description="İşlem kaydedebilmek için bir hesap oluşturun."
          action={
            <Link href="/panel/kasa-banka/yeni" className={primaryButtonClass}>
              + Yeni Hesap
            </Link>
          }
        />
      ) : (
        <>
          <div className={`${cardClass} mb-6 flex items-center justify-between`}>
            <span className="text-sm text-muted">Toplam Bakiye</span>
            <span className="text-xl font-semibold">{formatCurrency(total)}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {accounts.map((account) => (
              <Link
                key={account.id}
                href={`/panel/kasa-banka/${account.id}`}
                className={`${cardClass} block transition-shadow hover:shadow-md`}
              >
                <p className="text-xs font-medium uppercase tracking-wide text-muted">
                  {accountTypeLabels[account.type]}
                </p>
                <p className="mt-1 text-base font-semibold">{account.name}</p>
                {account.bankName && (
                  <p className="text-sm text-muted">{account.bankName}</p>
                )}
                <p className="mt-3 text-2xl font-semibold">
                  {formatCurrency(balances[account.id] ?? 0)}
                </p>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
