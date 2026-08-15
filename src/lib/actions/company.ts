"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";

export type CompanyActionState = { error?: string; success?: boolean } | undefined;

const companySchema = z.object({
  name: z.string().trim().min(2, "İşletme adı en az 2 karakter olmalı."),
  taxNumber: z.string().trim().optional(),
  taxOffice: z.string().trim().optional(),
  address: z.string().trim().optional(),
  phone: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .optional()
    .refine((v) => !v || z.string().email().safeParse(v).success, {
      message: "Geçerli bir e-posta girin.",
    }),
});

export async function updateCompanyAction(
  _prevState: CompanyActionState,
  formData: FormData
): Promise<CompanyActionState> {
  const session = await requireSession();
  const parsed = companySchema.safeParse({
    name: formData.get("name"),
    taxNumber: formData.get("taxNumber") || undefined,
    taxOffice: formData.get("taxOffice") || undefined,
    address: formData.get("address") || undefined,
    phone: formData.get("phone") || undefined,
    email: formData.get("email") || undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol edin." };
  }

  await prisma.company.update({
    where: { id: session.companyId },
    data: parsed.data,
  });

  revalidatePath("/panel/ayarlar");
  revalidatePath("/panel");
  return { success: true };
}
