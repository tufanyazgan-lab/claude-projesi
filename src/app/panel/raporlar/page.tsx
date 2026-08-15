import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getContactBalances } from "@/lib/accounting";
import { formatCurrency } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { cardClass } from "@/lib/ui";

const MONTH_LABELS = [
  "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
  "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
];

export default async function RaporlarPage() {
  const session = await requireSession();
  const companyId = session.companyId;

  const now = new Date();
  const months = Array.from({ length: 6 }).map((_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const rangeStart = new Date(months[0].year, months[0].month, 1);

  const [transactions, contacts] = await Promise.all([
    prisma.transaction.findMany({
      where: { companyId, date: { gte: rangeStart } },
      select: { date: true, kind: true, amount: true },
    }),
    prisma.contact.findMany({ where: { companyId }, select: { id: true, name: true } }),
  ]);

  const monthlyData = months.map(({ year, month }) => {
    const income = transactions
      .filter(
        (t) =>
          t.date.getFullYear() === year &&
          t.date.getMonth() === month &&
          (t.kind === "TAHSILAT" || t.kind === "GELIR")
      )
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter(
        (t) =>
          t.date.getFullYear() === year &&
          t.date.getMonth() === month &&
          (t.kind === "ODEME" || t.kind === "GIDER")
      )
      .reduce((sum, t) => sum + t.amount, 0);
    return { label: `${MONTH_LABELS[month]} ${year}`, income, expense, net: income - expense };
  });

  const maxAmount = Math.max(1, ...monthlyData.flatMap((m) => [m.income, m.expense]));

  const balances = await getContactBalances(companyId);
  const balanceRows = contacts
    .map((c) => ({ ...c, balance: balances[c.id] ?? 0 }))
    .filter((c) => c.balance !== 0)
    .sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance))
    .slice(0, 10);
  const totalReceivable = Object.values(balances)
    .filter((b) => b > 0)
    .reduce((sum, b) => sum + b, 0);
  const totalPayable = Object.values(balances)
    .filter((b) => b < 0)
    .reduce((sum, b) => sum + Math.abs(b), 0);

  return (
    <div>
      <PageHeader title="Raporlar" description="İşletmenizin gelir-gider ve cari bakiye özetleri." />

      <div className={`${cardClass} mb-6`}>
        <h2 className="mb-4 text-sm font-semibold text-muted">Son 6 Ay Gelir - Gider</h2>
        <div className="space-y-3">
          {monthlyData.map((m) => (
            <div key={m.label}>
              <div className="mb-1 flex items-center justify-between text-xs text-muted">
                <span>{m.label}</span>
                <span
                  className={m.net >= 0 ? "text-green-700" : "text-red-700"}
                >
                  Net: {formatCurrency(m.net)}
                </span>
              </div>
              <div className="flex h-2 gap-1 overflow-hidden rounded-full bg-black/5">
                <div
                  className="h-full bg-green-500"
                  style={{ width: `${(m.income / maxAmount) * 50}%` }}
                  title={`Gelir: ${formatCurrency(m.income)}`}
                />
                <div
                  className="h-full bg-red-400"
                  style={{ width: `${(m.expense / maxAmount) * 50}%` }}
                  title={`Gider: ${formatCurrency(m.expense)}`}
                />
              </div>
              <div className="mt-1 flex justify-between text-xs text-muted">
                <span>Gelir: {formatCurrency(m.income)}</span>
                <span>Gider: {formatCurrency(m.expense)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={cardClass}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-muted">Cari Bakiye Özeti</h2>
          <Link href="/panel/cariler" className="text-sm font-medium text-brand-dark hover:underline">
            Tüm Cariler →
          </Link>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
          <div className="rounded-lg bg-green-50 px-4 py-3">
            <p className="text-muted">Toplam Alacak</p>
            <p className="text-lg font-semibold text-green-700">
              {formatCurrency(totalReceivable)}
            </p>
          </div>
          <div className="rounded-lg bg-red-50 px-4 py-3">
            <p className="text-muted">Toplam Borç</p>
            <p className="text-lg font-semibold text-red-700">{formatCurrency(totalPayable)}</p>
          </div>
        </div>

        {balanceRows.length === 0 ? (
          <p className="text-sm text-muted">Bakiyesi olan cari hesap bulunmuyor.</p>
        ) : (
          <ul className="divide-y divide-border">
            {balanceRows.map((c) => (
              <li key={c.id} className="flex items-center justify-between py-2 text-sm">
                <Link href={`/panel/cariler/${c.id}`} className="hover:underline">
                  {c.name}
                </Link>
                <span className={c.balance > 0 ? "text-green-700" : "text-red-700"}>
                  {formatCurrency(c.balance)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
