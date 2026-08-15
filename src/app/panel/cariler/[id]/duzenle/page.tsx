import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/PageHeader";
import { ContactForm } from "@/components/cariler/ContactForm";
import { updateContactAction } from "@/lib/actions/contacts";
import { cardClass } from "@/lib/ui";

export default async function CariDuzenlePage({
  params,
}: PageProps<"/panel/cariler/[id]/duzenle">) {
  const { id } = await params;
  const session = await requireSession();
  const contact = await prisma.contact.findFirst({
    where: { id, companyId: session.companyId },
  });
  if (!contact) notFound();

  const boundAction = updateContactAction.bind(null, contact.id);

  return (
    <div>
      <PageHeader title={`${contact.name} - Düzenle`} />
      <div className={`${cardClass} max-w-2xl`}>
        <ContactForm
          action={boundAction}
          contact={contact}
          cancelHref={`/panel/cariler/${contact.id}`}
        />
      </div>
    </div>
  );
}
