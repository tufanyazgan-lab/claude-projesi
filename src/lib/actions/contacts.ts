"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import type { ActionState } from "@/lib/actions/auth";

const contactSchema = z.object({
  type: z.enum(["MUSTERI", "TEDARIKCI", "HER_IKISI"]),
  name: z.string().trim().min(2, "Cari adı en az 2 karakter olmalı."),
  taxNumber: z.string().trim().optional(),
  taxOffice: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: "Geçerli bir e-posta girin.",
    }),
  address: z.string().trim().optional(),
  openingBalance: z.coerce.number().default(0),
  notes: z.string().trim().optional(),
});

function parseContactForm(formData: FormData) {
  return contactSchema.safeParse({
    type: formData.get("type"),
    name: formData.get("name"),
    taxNumber: formData.get("taxNumber") || undefined,
    taxOffice: formData.get("taxOffice") || undefined,
    phone: formData.get("phone") || undefined,
    email: formData.get("email") || undefined,
    address: formData.get("address") || undefined,
    openingBalance: formData.get("openingBalance") || 0,
    notes: formData.get("notes") || undefined,
  });
}

export async function createContactAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseContactForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol edin." };
  }

  const contact = await prisma.contact.create({
    data: { companyId: session.companyId, ...parsed.data },
  });

  revalidatePath("/panel/cariler");
  redirect(`/panel/cariler/${contact.id}`);
}

export async function updateContactAction(
  contactId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseContactForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol edin." };
  }

  const existing = await prisma.contact.findFirst({
    where: { id: contactId, companyId: session.companyId },
  });
  if (!existing) {
    return { error: "Cari hesap bulunamadı." };
  }

  await prisma.contact.update({
    where: { id: contactId },
    data: parsed.data,
  });

  revalidatePath("/panel/cariler");
  revalidatePath(`/panel/cariler/${contactId}`);
  redirect(`/panel/cariler/${contactId}`);
}

export async function deleteContactAction(contactId: string) {
  const session = await requireSession();

  const existing = await prisma.contact.findFirst({
    where: { id: contactId, companyId: session.companyId },
  });
  if (!existing) return;

  const invoiceCount = await prisma.invoice.count({
    where: { contactId, companyId: session.companyId },
  });
  if (invoiceCount > 0) {
    throw new Error(
      "Bu cari hesaba ait faturalar bulunduğu için silinemez. Önce faturaları kaldırın."
    );
  }

  await prisma.transaction.deleteMany({
    where: { contactId, companyId: session.companyId },
  });
  await prisma.contact.delete({ where: { id: contactId } });

  revalidatePath("/panel/cariler");
  redirect("/panel/cariler");
}
