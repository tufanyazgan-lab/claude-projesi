import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const email = "demo@example.com";
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log("Demo verisi zaten mevcut, atlanıyor.");
    return;
  }

  const passwordHash = await bcrypt.hash("demo1234", 10);
  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 14);

  const company = await prisma.company.create({
    data: {
      name: "Demo İşletme A.Ş.",
      taxNumber: "1111111111",
      taxOffice: "Kadıköy",
      phone: "0212 000 00 00",
      email: "info@demoisletme.com",
      plan: "TRIAL",
      trialEndsAt,
      users: {
        create: {
          name: "Demo Kullanıcı",
          email,
          password: passwordHash,
          role: "ADMIN",
        },
      },
    },
  });

  const kasa = await prisma.cashAccount.create({
    data: { companyId: company.id, type: "KASA", name: "Ana Kasa", openingBalance: 5000 },
  });
  const banka = await prisma.cashAccount.create({
    data: {
      companyId: company.id,
      type: "BANKA",
      name: "İş Bankası Vadesiz",
      bankName: "Türkiye İş Bankası",
      iban: "TR00 0000 0000 0000 0000 0000 00",
      openingBalance: 20000,
    },
  });

  const musteri = await prisma.contact.create({
    data: {
      companyId: company.id,
      type: "MUSTERI",
      name: "ABC Elektronik Ltd. Şti.",
      taxNumber: "1234567890",
      taxOffice: "Şişli",
      phone: "0532 000 00 00",
      email: "info@abcelektronik.com",
    },
  });

  const tedarikci = await prisma.contact.create({
    data: {
      companyId: company.id,
      type: "TEDARIKCI",
      name: "Mega Toptan Tedarik A.Ş.",
      taxNumber: "9876543210",
      taxOffice: "Ümraniye",
      phone: "0216 000 00 00",
    },
  });

  const mouse = await prisma.product.create({
    data: {
      companyId: company.id,
      type: "URUN",
      code: "MSE-001",
      name: "Kablosuz Mouse",
      unit: "Adet",
      salePrice: 500,
      purchasePrice: 300,
      vatRate: 20,
      stockQuantity: 47,
      criticalStock: 5,
    },
  });

  await prisma.product.create({
    data: {
      companyId: company.id,
      type: "URUN",
      code: "KLV-001",
      name: "Kablolu Klavye",
      unit: "Adet",
      salePrice: 350,
      purchasePrice: 200,
      vatRate: 20,
      stockQuantity: 30,
      criticalStock: 5,
    },
  });

  await prisma.product.create({
    data: {
      companyId: company.id,
      type: "HIZMET",
      name: "Bilgisayar Bakım Hizmeti",
      unit: "Saat",
      salePrice: 400,
      purchasePrice: 0,
      vatRate: 20,
      trackStock: false,
    },
  });

  const invoice = await prisma.invoice.create({
    data: {
      companyId: company.id,
      type: "SATIS",
      number: "SAT-2026-0001",
      contactId: musteri.id,
      issueDate: new Date(),
      status: "KISMI_ODENDI",
      subtotal: 1500,
      vatTotal: 300,
      total: 1800,
      paidAmount: 900,
      lines: {
        create: [
          {
            productId: mouse.id,
            description: "Kablosuz Mouse",
            quantity: 3,
            unitPrice: 500,
            vatRate: 20,
            lineTotal: 1500,
          },
        ],
      },
    },
  });

  await prisma.transaction.create({
    data: {
      companyId: company.id,
      cashAccountId: kasa.id,
      kind: "TAHSILAT",
      amount: 900,
      date: new Date(),
      description: "Kısmi tahsilat",
      contactId: musteri.id,
      invoiceId: invoice.id,
    },
  });

  await prisma.transaction.create({
    data: {
      companyId: company.id,
      cashAccountId: banka.id,
      kind: "GIDER",
      amount: 2500,
      date: new Date(),
      description: "Ofis kirası",
      category: "Kira",
    },
  });

  await prisma.invoice.create({
    data: {
      companyId: company.id,
      type: "ALIS",
      number: "ALS-2026-0001",
      contactId: tedarikci.id,
      issueDate: new Date(),
      status: "KESILDI",
      subtotal: 3000,
      vatTotal: 600,
      total: 3600,
      paidAmount: 0,
      lines: {
        create: [
          {
            productId: mouse.id,
            description: "Kablosuz Mouse",
            quantity: 10,
            unitPrice: 300,
            vatRate: 20,
            lineTotal: 3000,
          },
        ],
      },
    },
  });

  console.log("Demo verisi oluşturuldu.");
  console.log("Giriş bilgileri: demo@example.com / demo1234");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
