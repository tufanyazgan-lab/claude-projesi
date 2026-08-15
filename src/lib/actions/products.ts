"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/auth";
import type { ActionState } from "@/lib/actions/auth";

const productSchema = z.object({
  type: z.enum(["URUN", "HIZMET"]),
  code: z.string().trim().optional(),
  name: z.string().trim().min(2, "Ürün/hizmet adı en az 2 karakter olmalı."),
  unit: z.string().trim().min(1, "Birim gerekli.").default("Adet"),
  salePrice: z.coerce.number().min(0, "Satış fiyatı negatif olamaz."),
  purchasePrice: z.coerce.number().min(0).default(0),
  vatRate: z.coerce.number().min(0).max(100).default(20),
  stockQuantity: z.coerce.number().default(0),
  criticalStock: z.coerce.number().default(0),
  trackStock: z.coerce.boolean().default(true),
});

function parseProductForm(formData: FormData) {
  return productSchema.safeParse({
    type: formData.get("type"),
    code: formData.get("code") || undefined,
    name: formData.get("name"),
    unit: formData.get("unit") || "Adet",
    salePrice: formData.get("salePrice") || 0,
    purchasePrice: formData.get("purchasePrice") || 0,
    vatRate: formData.get("vatRate") || 20,
    stockQuantity: formData.get("stockQuantity") || 0,
    criticalStock: formData.get("criticalStock") || 0,
    trackStock: formData.get("trackStock") === "on",
  });
}

export async function createProductAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol edin." };
  }

  await prisma.product.create({
    data: { companyId: session.companyId, ...parsed.data },
  });

  revalidatePath("/panel/urunler");
  redirect("/panel/urunler");
}

export async function updateProductAction(
  productId: string,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const session = await requireSession();
  const parsed = parseProductForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Bilgileri kontrol edin." };
  }

  const existing = await prisma.product.findFirst({
    where: { id: productId, companyId: session.companyId },
  });
  if (!existing) {
    return { error: "Ürün bulunamadı." };
  }

  await prisma.product.update({
    where: { id: productId },
    data: parsed.data,
  });

  revalidatePath("/panel/urunler");
  redirect("/panel/urunler");
}

export async function deleteProductAction(productId: string) {
  const session = await requireSession();

  const existing = await prisma.product.findFirst({
    where: { id: productId, companyId: session.companyId },
  });
  if (!existing) return;

  const lineCount = await prisma.invoiceLine.count({ where: { productId } });
  if (lineCount > 0) {
    throw new Error(
      "Bu ürün faturalarda kullanıldığı için silinemez."
    );
  }

  await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/panel/urunler");
}
