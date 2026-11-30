import { describe, expect, it } from "vitest";

import {
  authenticityStatuses,
  demoBatches,
  findBatchByCodeOrVerificationId,
} from "@/lib/cocotrace-data";

describe("CocoTrace demo verification", () => {
  it("uses the three authenticity statuses requested for the prototype", () => {
    expect(authenticityStatuses).toEqual(["Asli", "Perlu Cek", "Tidak Valid"]);
  });

  it("finds a demo batch by either its batch code or verification ID", () => {
    expect(findBatchByCodeOrVerificationId(demoBatches, "ct-2026-031")?.status).toBe("Asli");
    expect(findBatchByCodeOrVerificationId(demoBatches, "ctc-v-4b90")?.status).toBe("Perlu Cek");
  });

  it("returns the Tidak Valid result for the invalid demo batch", () => {
    expect(findBatchByCodeOrVerificationId(demoBatches, "CT-2026-027")?.status).toBe("Tidak Valid");
  });

  it("does not mark an unknown code as an invalid batch", () => {
    expect(findBatchByCodeOrVerificationId(demoBatches, "kode-tidak-ada")).toBeUndefined();
  });
});