import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/format";
import { planLabels } from "@/lib/labels";
import { PageHeader } from "@/components/ui/PageHeader";
import { CompanyForm } from "@/components/ayarlar/CompanyForm";
import { cardClass, secondaryButtonClass } from "@/lib/ui";
import { logoutAction } from "@/lib/actions/auth";

export default async function AyarlarPage() {
  const session = await requireSession();
  const company = await prisma.company.findUniqueOrThrow({
    where: { id: session.companyId },
  });

  return (
    <div>
      <PageHeader title="Ayarlar" description="İşletme bilgilerinizi ve abonelik durumunuzu yönetin." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className={`${cardClass} lg:col-span-2`}>
          <h2 className="mb-4 text-sm font-semibold text-muted">İşletme Bilgileri</h2>
          <CompanyForm company={company} />
        </div>

        <div className="space-y-6">
          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-semibold text-muted">Abonelik</h2>
            <p className="text-lg font-semibold">{planLabels[company.plan]}</p>
            {company.trialEndsAt && (
              <p className="mt-1 text-sm text-muted">
                Deneme sürümü bitiş: {formatDate(company.trialEndsAt)}
              </p>
            )}
          </div>

          <div className={cardClass}>
            <h2 className="mb-3 text-sm font-semibold text-muted">Hesabım</h2>
            <p className="text-sm font-medium">{session.name}</p>
            <p className="text-sm text-muted">{session.email}</p>
            <form action={logoutAction} className="mt-4">
              <button type="submit" className={`${secondaryButtonClass} w-full`}>
                Çıkış Yap
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
