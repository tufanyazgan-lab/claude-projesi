import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Cari bakiye: pozitif değer, cari hesabın bize olan borcunu (alacağımızı) gösterir.
 * Negatif değer ise bizim cariye borçlu olduğumuzu gösterir.
 */
export async function getContactBalances(
  companyId: string
): Promise<Record<string, number>> {
  const contacts = await prisma.contact.findMany({
    where: { companyId },
    select: { id: true, openingBalance: true },
  });

  const invoiceSums = await prisma.invoice.groupBy({
    by: ["contactId", "type"],
    where: { companyId, status: { not: "IPTAL" } },
    _sum: { total: true },
  });

  const transactionSums = await prisma.transaction.groupBy({
    by: ["contactId", "kind"],
    where: { companyId, contactId: { not: null } },
    _sum: { amount: true },
  });

  const balances: Record<string, number> = {};
  for (const contact of contacts) {
    balances[contact.id] = contact.openingBalance;
  }

  for (const row of invoiceSums) {
    const amount = row._sum.total ?? 0;
    const current = balances[row.contactId] ?? 0;
    balances[row.contactId] =
      current + (row.type === "SATIS" ? amount : -amount);
  }

  for (const row of transactionSums) {
    if (!row.contactId) continue;
    const amount = row._sum.amount ?? 0;
    const current = balances[row.contactId] ?? 0;
    if (row.kind === "TAHSILAT") {
      balances[row.contactId] = current - amount;
    } else if (row.kind === "ODEME") {
      balances[row.contactId] = current + amount;
    }
  }

  return balances;
}

export async function getContactBalance(
  companyId: string,
  contactId: string
) {
  const balances = await getContactBalances(companyId);
  return balances[contactId] ?? 0;
}

/** Kasa/banka hesabının güncel bakiyesi (açılış bakiyesi + hareketler). */
export async function getCashAccountBalances(
  companyId: string
): Promise<Record<string, number>> {
  const accounts = await prisma.cashAccount.findMany({
    where: { companyId },
    select: { id: true, openingBalance: true },
  });

  const sums = await prisma.transaction.groupBy({
    by: ["cashAccountId", "kind"],
    where: { companyId },
    _sum: { amount: true },
  });

  const balances: Record<string, number> = {};
  for (const acc of accounts) {
    balances[acc.id] = acc.openingBalance;
  }

  for (const row of sums) {
    const amount = row._sum.amount ?? 0;
    const current = balances[row.cashAccountId] ?? 0;
    const isInflow = row.kind === "TAHSILAT" || row.kind === "GELIR";
    balances[row.cashAccountId] = current + (isInflow ? amount : -amount);
  }

  return balances;
}

export async function getCashAccountBalance(
  companyId: string,
  cashAccountId: string
) {
  const balances = await getCashAccountBalances(companyId);
  return balances[cashAccountId] ?? 0;
}

/** Bir faturaya bağlı tahsilat/ödeme toplamı üzerinden yeni durum belirler. */
export function computeInvoiceStatus(total: number, paidAmount: number) {
  if (paidAmount <= 0) return "KESILDI" as const;
  if (paidAmount >= total) return "ODENDI" as const;
  return "KISMI_ODENDI" as const;
}

/** Faturaya bağlı tahsilat/ödeme toplamına göre paidAmount ve status alanlarını yeniden hesaplayıp kaydeder. */
export async function recalcInvoicePaymentState(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) return;

  const sum = await prisma.transaction.aggregate({
    where: {
      invoiceId,
      kind: invoice.type === "SATIS" ? "TAHSILAT" : "ODEME",
    },
    _sum: { amount: true },
  });

  const paidAmount = sum._sum.amount ?? 0;
  const status =
    invoice.status === "IPTAL" ? "IPTAL" : computeInvoiceStatus(invoice.total, paidAmount);

  await prisma.invoice.update({
    where: { id: invoiceId },
    data: { paidAmount, status },
  });
}

/** Fatura türüne göre bir sonraki önerilen fatura numarasını üretir: SAT-2026-0001 / ALS-2026-0001 */
export async function generateNextInvoiceNumber(
  companyId: string,
  type: "SATIS" | "ALIS"
) {
  const prefix = type === "SATIS" ? "SAT" : "ALS";
  const year = new Date().getFullYear();
  const count = await prisma.invoice.count({
    where: {
      companyId,
      type,
      issueDate: {
        gte: new Date(`${year}-01-01T00:00:00.000Z`),
        lt: new Date(`${year + 1}-01-01T00:00:00.000Z`),
      },
    },
  });
  const seq = String(count + 1).padStart(4, "0");
  return `${prefix}-${year}-${seq}`;
}
