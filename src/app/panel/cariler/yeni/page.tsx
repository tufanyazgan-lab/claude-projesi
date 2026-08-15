import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/cariler/ContactForm";
import { createContactAction } from "@/lib/actions/contacts";
import { cardClass } from "@/lib/ui";

export default function YeniCariPage() {
  return (
    <div>
      <PageHeader title="Yeni Cari Hesap" description="Müşteri veya tedarikçi bilgilerini girin." />
      <div className={`${cardClass} max-w-2xl`}>
        <ContactForm action={createContactAction} cancelHref="/panel/cariler" />
      </div>
    </div>
  );
}
