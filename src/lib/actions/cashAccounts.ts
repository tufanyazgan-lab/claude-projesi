"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import type { ActionState } from "@/lib/actions/auth";

const accountSchema = z.object({
  type: z.enum(["KASA", "BANKA"]),
  name: z.string().trim().min(2, "Hesap adı en az 2 karakter olmalı."),
  bankName: z.string().trim().optional(),
  iban: z.string().trim().optional(),
  openingBalance: z.coerce.number().default(0),
});

export async function createCashAccountAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = accountSchema.safeParse({
    type: formData.get("type"),
    name: formData.get("name"),
    bankName: formData.get("bankName") || undefined,
    iban: formData.get("iban") || undefined,
    openingBalance: formData.get("openingBalance") || 0,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol edin." };
  }

  const account = await prisma.cashAccount.create({
    data: { companyId: session.companyId, ...parsed.data },
  });

  revalidatePath("/panel/kasa-banka");
  redirect(`/panel/kasa-banka/${account.id}`);
}

export async function deleteCashAccountAction(cashAccountId: string) {
  const session = await requireSession();

  const existing = await prisma.cashAccount.findFirst({
    where: { id: cashAccountId, companyId: session.companyId },
  });
  if (!existing) return;

  const txCount = await prisma.transaction.count({ where: { cashAccountId } });
  if (txCount > 0) {
    throw new Error("Bu hesaba ait hareketler bulunduğu için silinemez.");
  }

  await prisma.cashAccount.delete({ where: { id: cashAccountId } });
  revalidatePath("/panel/kasa-banka");
  redirect("/panel/kasa-banka");
}
