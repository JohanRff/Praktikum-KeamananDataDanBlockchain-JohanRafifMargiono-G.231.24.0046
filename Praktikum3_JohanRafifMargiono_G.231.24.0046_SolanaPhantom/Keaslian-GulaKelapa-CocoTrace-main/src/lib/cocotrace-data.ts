export const DEMO_PRODUCER = "Mitra Tani Cianjur";

export const authenticityStatuses = ["Asli", "Perlu Cek", "Tidak Valid"] as const;
export type AuthenticityStatus = (typeof authenticityStatuses)[number];

export interface CoconutBatch {
  id: string;
  batchCode: string;
  verificationId: string;
  producer: string;
  origin: string;
  quantityKg: number;
  status: AuthenticityStatus;
  testedAt: string;
  moisturePct: number;
  sucrosePct: number;
  purityPct: number;
  simulatedHash: string;
}

export interface NewBatchInput {
  batchCode: string;
  producer: string;
  origin: string;
  quantityKg: number;
  status: AuthenticityStatus;
  moisturePct: number;
  sucrosePct: number;
  purityPct: number;
}

export const demoBatches: CoconutBatch[] = [
  {
    id: "demo-031",
    batchCode: "CT-2026-031",
    verificationId: "CTC-V-8F21",
    producer: DEMO_PRODUCER,
    origin: "Cianjur, Jawa Barat",
    quantityKg: 340,
    status: "Asli",
    testedAt: "30 Nov 2026",
    moisturePct: 2.8,
    sucrosePct: 91.6,
    purityPct: 98.2,
    simulatedHash: "SIM-CT2026031-8F21",
  },
  {
    id: "demo-030",
    batchCode: "CT-2026-030",
    verificationId: "CTC-V-7C14",
    producer: DEMO_PRODUCER,
    origin: "Cianjur, Jawa Barat",
    quantityKg: 280,
    status: "Asli",
    testedAt: "28 Nov 2026",
    moisturePct: 3,
    sucrosePct: 90.9,
    purityPct: 97.8,
    simulatedHash: "SIM-CT2026030-7C14",
  },
  {
    id: "demo-029",
    batchCode: "CT-2026-029",
    verificationId: "CTC-V-4B90",
    producer: "Koperasi Nira Sukabumi",
    origin: "Sukabumi, Jawa Barat",
    quantityKg: 520,
    status: "Perlu Cek",
    testedAt: "27 Nov 2026",
    moisturePct: 4.7,
    sucrosePct: 87.6,
    purityPct: 93.4,
    simulatedHash: "SIM-CT2026029-4B90",
  },
  {
    id: "demo-028",
    batchCode: "CT-2026-028",
    verificationId: "CTC-V-2D63",
    producer: "Mitra Palma Kulon Progo",
    origin: "Kulon Progo, DI Yogyakarta",
    quantityKg: 410,
    status: "Asli",
    testedAt: "25 Nov 2026",
    moisturePct: 2.6,
    sucrosePct: 92.1,
    purityPct: 98.5,
    simulatedHash: "SIM-CT2026028-2D63",
  },
  {
    id: "demo-027",
    batchCode: "CT-2026-027",
    verificationId: "CTC-V-1A55",
    producer: "Koperasi Nira Sukabumi",
    origin: "Sukabumi, Jawa Barat",
    quantityKg: 190,
    status: "Tidak Valid",
    testedAt: "24 Nov 2026",
    moisturePct: 7.1,
    sucrosePct: 79.4,
    purityPct: 84.9,
    simulatedHash: "SIM-CT2026027-1A55",
  },
  {
    id: "demo-026",
    batchCode: "CT-2026-026",
    verificationId: "CTC-V-6E32",
    producer: DEMO_PRODUCER,
    origin: "Cianjur, Jawa Barat",
    quantityKg: 315,
    status: "Asli",
    testedAt: "22 Nov 2026",
    moisturePct: 2.9,
    sucrosePct: 91.2,
    purityPct: 97.6,
    simulatedHash: "SIM-CT2026026-6E32",
  },
];

export function findBatchByCodeOrVerificationId(
  batches: CoconutBatch[],
  query: string,
): CoconutBatch | undefined {
  const normalizedQuery = query.trim().toLocaleUpperCase("id-ID");
  if (!normalizedQuery) return undefined;

  return batches.find((batch) => {
    return (
      batch.batchCode.toLocaleUpperCase("id-ID") === normalizedQuery ||
      batch.verificationId.toLocaleUpperCase("id-ID") === normalizedQuery
    );
  });
}

export function createDemoBatch(input: NewBatchInput, existing: CoconutBatch[]): CoconutBatch {
  const sequence = String(existing.length + 1).padStart(3, "0");
  const cleanCode = input.batchCode.trim().toUpperCase();
  const hashCode = cleanCode.replace(/[^A-Z0-9]/g, "");

  return {
    id: `demo-${sequence}-${hashCode.toLowerCase()}`,
    batchCode: cleanCode,
    verificationId: `CTC-V-${sequence}`,
    producer: input.producer.trim(),
    origin: input.origin.trim(),
    quantityKg: input.quantityKg,
    status: input.status,
    testedAt: new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date()),
    moisturePct: input.moisturePct,
    sucrosePct: input.sucrosePct,
    purityPct: input.purityPct,
    simulatedHash: `SIM-${hashCode}-${sequence}`,
  };
}

export function formatKilograms(value: number): string {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(value);
}