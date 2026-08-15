import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getContactBalances } from "@/lib/accounting";
import { formatCurrency } from "@/lib/format";
import { contactTypeLabels } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { primaryButtonClass } from "@/lib/ui";

export default async function CarilerPage() {
  const session = await requireSession();
  const [contacts, balances] = await Promise.all([
    prisma.contact.findMany({
      where: { companyId: session.companyId },
      orderBy: { name: "asc" },
    }),
    getContactBalances(session.companyId),
  ]);

  return (
    <div>
      <PageHeader
        title="Cari Hesaplar"
        description="Müşteri ve tedarikçilerinizi yönetin."
        action={
          <Link href="/panel/cariler/yeni" className={primaryButtonClass}>
            + Yeni Cari
          </Link>
        }
      />

      {contacts.length === 0 ? (
        <EmptyState
          title="Henüz cari hesabınız yok"
          description="Müşteri veya tedarikçi ekleyerek başlayın."
          action={
            <Link href="/panel/cariler/yeni" className={primaryButtonClass}>
              + Yeni Cari Ekle
            </Link>
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted">
                <th className="px-4 py-3 font-medium">Ad / Unvan</th>
                <th className="px-4 py-3 font-medium">Tür</th>
                <th className="px-4 py-3 font-medium">Telefon</th>
                <th className="px-4 py-3 text-right font-medium">Bakiye</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((contact) => {
                const balance = balances[contact.id] ?? 0;
                return (
                  <tr key={contact.id} className="border-b border-border last:border-0 hover:bg-black/[0.02]">
                    <td className="px-4 py-3">
                      <Link
                        href={`/panel/cariler/${contact.id}`}
                        className="font-medium text-brand-dark hover:underline"
                      >
                        {contact.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {contactTypeLabels[contact.type]}
                    </td>
                    <td className="px-4 py-3 text-muted">{contact.phone || "—"}</td>
                    <td
                      className={`px-4 py-3 text-right font-medium ${
                        balance > 0
                          ? "text-green-700"
                          : balance < 0
                            ? "text-red-700"
                            : "text-muted"
                      }`}
                    >
                      {formatCurrency(balance)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
