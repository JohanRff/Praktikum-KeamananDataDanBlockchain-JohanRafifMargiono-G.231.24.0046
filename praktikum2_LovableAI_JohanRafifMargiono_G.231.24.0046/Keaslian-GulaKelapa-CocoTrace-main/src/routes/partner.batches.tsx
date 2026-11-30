import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";

import { BatchTable, DashboardShell, DemoNote, PageTitle } from "@/components/cocotrace-ui";
import { Input } from "@/components/ui/input";
import { useCocoTrace } from "@/components/cocotrace-context";
import { DEMO_PRODUCER } from "@/lib/cocotrace-data";

export const Route = createFileRoute("/partner/batches")({
  head: () => ({
    meta: [
      { title: "Batch Milik Mitra | CocoTrace" },
      { name: "description", content: "Daftar batch gula kelapa demo milik mitra produsen CocoTrace." },
      { property: "og:title", content: "Batch Milik Mitra | CocoTrace" },
      { property: "og:description", content: "Daftar batch gula kelapa demo milik mitra produsen CocoTrace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnerBatchesPage,
});

function PartnerBatchesPage() {
  const { batches } = useCocoTrace();
  const [query, setQuery] = useState("");
  const mine = batches.filter((batch) => batch.producer === DEMO_PRODUCER);
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("id-ID");
    return mine.filter((batch) => [batch.batchCode, batch.verificationId, batch.origin]
      .some((value) => value.toLocaleLowerCase("id-ID").includes(needle)));
  }, [mine, query]);

  return (
    <DashboardShell role="producer">
      <PageTitle
        eyebrow="Registri mitra"
        title="Batch saya"
        description="Batch gula kelapa yang tercatat untuk Mitra Tani Cianjur."
      />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Cari kode batch atau wilayah asal" aria-label="Cari batch milik saya" className="h-11 bg-card pl-10" />
        </div>
        <p className="text-sm text-muted-foreground">{filtered.length} dari {mine.length} batch demo</p>
      </div>
      <BatchTable batches={filtered} />
      <DemoNote className="mt-5" />
    </DashboardShell>
  );
}