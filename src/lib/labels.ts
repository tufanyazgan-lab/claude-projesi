export const contactTypeLabels: Record<string, string> = {
  MUSTERI: "Müşteri",
  TEDARIKCI: "Tedarikçi",
  HER_IKISI: "Müşteri & Tedarikçi",
};

export const invoiceTypeLabels: Record<string, string> = {
  SATIS: "Satış Faturası",
  ALIS: "Alış Faturası",
};

export const invoiceStatusLabels: Record<string, string> = {
  TASLAK: "Taslak",
  KESILDI: "Kesildi",
  KISMI_ODENDI: "Kısmi Ödendi",
  ODENDI: "Ödendi",
  IPTAL: "İptal",
};

export const invoiceStatusColors: Record<string, string> = {
  TASLAK: "bg-zinc-100 text-zinc-700",
  KESILDI: "bg-amber-100 text-amber-800",
  KISMI_ODENDI: "bg-blue-100 text-blue-800",
  ODENDI: "bg-green-100 text-green-800",
  IPTAL: "bg-red-100 text-red-700",
};

export const transactionKindLabels: Record<string, string> = {
  TAHSILAT: "Tahsilat",
  ODEME: "Ödeme",
  GELIR: "Diğer Gelir",
  GIDER: "Diğer Gider",
};

export const accountTypeLabels: Record<string, string> = {
  KASA: "Kasa",
  BANKA: "Banka",
};

export const productTypeLabels: Record<string, string> = {
  URUN: "Ürün",
  HIZMET: "Hizmet",
};

export const planLabels: Record<string, string> = {
  TRIAL: "Deneme Sürümü",
  STANDART: "Standart",
  PROFESYONEL: "Profesyonel",
};
