"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import { recalcInvoicePaymentState } from "@/lib/accounting";
import type { ActionState } from "@/lib/actions/auth";

const transactionSchema = z.object({
  cashAccountId: z.string().min(1, "Kasa/banka hesabı seçin."),
  kind: z.enum(["TAHSILAT", "ODEME", "GELIR", "GIDER"]),
  amount: z.coerce.number().positive("Tutar sıfırdan büyük olmalı."),
  date: z.string().min(1, "Tarih gerekli."),
  description: z.string().trim().optional(),
  category: z.string().trim().optional(),
  contactId: z.string().optional(),
  invoiceId: z.string().optional(),
  redirectTo: z.string().min(1),
});

function parseTransactionForm(formData: FormData) {
  return transactionSchema.safeParse({
    cashAccountId: formData.get("cashAccountId"),
    kind: formData.get("kind"),
    amount: formData.get("amount"),
    date: formData.get("date"),
    description: formData.get("description") || undefined,
    category: formData.get("category") || undefined,
    contactId: formData.get("contactId") || undefined,
    invoiceId: formData.get("invoiceId") || undefined,
    redirectTo: formData.get("redirectTo") || "/panel/kasa-banka",
  });
}

export async function createTransactionAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseTransactionForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol edin." };
  }

  const { redirectTo, ...data } = parsed.data;

  const account = await prisma.cashAccount.findFirst({
    where: { id: data.cashAccountId, companyId: session.companyId },
  });
  if (!account) {
    return { error: "Seçilen kasa/banka hesabı bulunamadı." };
  }

  await prisma.transaction.create({
    data: {
      companyId: session.companyId,
      cashAccountId: data.cashAccountId,
      kind: data.kind,
      amount: data.amount,
      date: new Date(data.date),
      description: data.description,
      category: data.category,
      contactId: data.contactId || null,
      invoiceId: data.invoiceId || null,
    },
  });

  if (data.invoiceId) {
    await recalcInvoicePaymentState(data.invoiceId);
  }

  revalidatePath("/panel/kasa-banka");
  revalidatePath(`/panel/kasa-banka/${data.cashAccountId}`);
  if (data.invoiceId) revalidatePath(`/panel/faturalar/${data.invoiceId}`);
  if (data.contactId) revalidatePath(`/panel/cariler/${data.contactId}`);
  revalidatePath("/panel");

  redirect(redirectTo);
}

export async function deleteTransactionAction(
  transactionId: string,
  redirectTo: string
) {
  const session = await requireSession();

  const transaction = await prisma.transaction.findFirst({
    where: { id: transactionId, companyId: session.companyId },
  });
  if (!transaction) return;

  await prisma.transaction.delete({ where: { id: transactionId } });

  if (transaction.invoiceId) {
    await recalcInvoicePaymentState(transaction.invoiceId);
    revalidatePath(`/panel/faturalar/${transaction.invoiceId}`);
  }
  if (transaction.contactId) {
    revalidatePath(`/panel/cariler/${transaction.contactId}`);
  }

  revalidatePath("/panel/kasa-banka");
  revalidatePath(`/panel/kasa-banka/${transaction.cashAccountId}`);
  revalidatePath("/panel");
  redirect(redirectTo);
}
