import { PageHeader } from "@/components/ui/PageHeader";
import { AccountForm } from "@/components/kasa-banka/AccountForm";
import { cardClass } from "@/lib/ui";

export default function YeniHesapPage() {
  return (
    <div>
      <PageHeader title="Yeni Kasa / Banka Hesabı" />
      <div className={`${cardClass} max-w-lg`}>
        <AccountForm />
      </div>
    </div>
  );
}
