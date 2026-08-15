"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import type { ActionState } from "@/lib/actions/auth";

const lineSchema = z.object({
  productId: z.string().optional().nullable(),
  description: z.string().trim().min(1, "Kalem açıklaması gerekli."),
  quantity: z.coerce.number().positive("Miktar sıfırdan büyük olmalı."),
  unitPrice: z.coerce.number().min(0, "Birim fiyat negatif olamaz."),
  vatRate: z.coerce.number().min(0).max(100),
});

const invoiceSchema = z.object({
  type: z.enum(["SATIS", "ALIS"]),
  number: z.string().trim().min(1, "Fatura numarası gerekli."),
  contactId: z.string().min(1, "Cari seçimi gerekli."),
  issueDate: z.string().min(1, "Tarih gerekli."),
  dueDate: z.string().optional(),
  notes: z.string().trim().optional(),
  lines: z.array(lineSchema).min(1, "En az bir kalem eklemelisiniz."),
});

export async function createInvoiceAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();

  let linesRaw: unknown;
  try {
    linesRaw = JSON.parse(String(formData.get("linesJson") || "[]"));
  } catch {
    return { error: "Fatura kalemleri okunamadı." };
  }

  const parsed = invoiceSchema.safeParse({
    type: formData.get("type"),
    number: formData.get("number"),
    contactId: formData.get("contactId"),
    issueDate: formData.get("issueDate"),
    dueDate: formData.get("dueDate") || undefined,
    notes: formData.get("notes") || undefined,
    lines: linesRaw,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol edin." };
  }

  const { type, number, contactId, issueDate, dueDate, notes, lines } = parsed.data;

  const contact = await prisma.contact.findFirst({
    where: { id: contactId, companyId: session.companyId },
  });
  if (!contact) {
    return { error: "Seçilen cari hesap bulunamadı." };
  }

  const computedLines = lines.map((line) => {
    const net = line.quantity * line.unitPrice;
    return { ...line, net, vat: net * (line.vatRate / 100) };
  });
  const subtotal = computedLines.reduce((sum, l) => sum + l.net, 0);
  const vatTotal = computedLines.reduce((sum, l) => sum + l.vat, 0);
  const total = subtotal + vatTotal;

  const invoice = await prisma.$transaction(async (tx) => {
    const created = await tx.invoice.create({
      data: {
        companyId: session.companyId,
        type,
        number,
        contactId,
        issueDate: new Date(issueDate),
        dueDate: dueDate ? new Date(dueDate) : null,
        notes,
        subtotal,
        vatTotal,
        total,
        status: "KESILDI",
        lines: {
          create: computedLines.map((line) => ({
            productId: line.productId || null,
            description: line.description,
            quantity: line.quantity,
            unitPrice: line.unitPrice,
            vatRate: line.vatRate,
            lineTotal: line.net,
          })),
        },
      },
    });

    for (const line of computedLines) {
      if (!line.productId) continue;
      const product = await tx.product.findFirst({
        where: { id: line.productId, companyId: session.companyId, type: "URUN", trackStock: true },
      });
      if (!product) continue;
      const delta = type === "SATIS" ? -line.quantity : line.quantity;
      await tx.product.update({
        where: { id: product.id },
        data: { stockQuantity: { increment: delta } },
      });
    }

    return created;
  });

  revalidatePath("/panel/faturalar");
  revalidatePath("/panel/urunler");
  revalidatePath(`/panel/cariler/${contactId}`);
  redirect(`/panel/faturalar/${invoice.id}`);
}

export async function cancelInvoiceAction(invoiceId: string) {
  const session = await requireSession();

  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, companyId: session.companyId },
    include: { lines: true },
  });
  if (!invoice) return;
  if (invoice.status === "IPTAL") return;

  const paymentCount = await prisma.transaction.count({ where: { invoiceId } });
  if (paymentCount > 0) {
    throw new Error(
      "Bu faturaya ait tahsilat/ödeme kayıtları var. Önce onları silin."
    );
  }

  await prisma.$transaction(async (tx) => {
    for (const line of invoice.lines) {
      if (!line.productId) continue;
      const product = await tx.product.findFirst({
        where: { id: line.productId, type: "URUN", trackStock: true },
      });
      if (!product) continue;
      const delta = invoice.type === "SATIS" ? line.quantity : -line.quantity;
      await tx.product.update({
        where: { id: product.id },
        data: { stockQuantity: { increment: delta } },
      });
    }

    await tx.invoice.update({
      where: { id: invoiceId },
      data: { status: "IPTAL" },
    });
  });

  revalidatePath("/panel/faturalar");
  revalidatePath(`/panel/faturalar/${invoiceId}`);
  revalidatePath("/panel/urunler");
}
