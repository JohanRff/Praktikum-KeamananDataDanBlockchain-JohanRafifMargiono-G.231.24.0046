import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Search } from "lucide-react";

import { BatchTable, DashboardShell, DemoNote, PageTitle } from "@/components/cocotrace-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCocoTrace } from "@/components/cocotrace-context";
import { authenticityStatuses, type AuthenticityStatus } from "@/lib/cocotrace-data";

export const Route = createFileRoute("/batches")({
  head: () => ({
    meta: [
      { title: "Daftar Batch Gula Kelapa | CocoTrace" },
      { name: "description", content: "Telusuri batch gula kelapa demo, hasil uji, produsen, dan kode verifikasinya." },
      { property: "og:title", content: "Daftar Batch Gula Kelapa | CocoTrace" },
      { property: "og:description", content: "Telusuri batch gula kelapa demo, hasil uji, produsen, dan kode verifikasinya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BatchesPage,
});

function BatchesPage() {
  const { batches } = useCocoTrace();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua status" | AuthenticityStatus>("Semua status");
  const filteredBatches = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("id-ID");
    return batches.filter((batch) => {
      const matchesText = [batch.batchCode, batch.verificationId, batch.producer, batch.origin]
        .some((value) => value.toLocaleLowerCase("id-ID").includes(needle));
      const matchesStatus = statusFilter === "Semua status" || batch.status === statusFilter;
      return matchesText && matchesStatus;
    });
  }, [batches, query, statusFilter]);

  return (
    <DashboardShell role="admin">
      <PageTitle
        eyebrow="Registri batch"
        title="Daftar batch gula kelapa"
        description="Catatan uji dan asal produk untuk seluruh mitra demo."
        action={<Button asChild><Link to="/admin">Tambah batch</Link></Button>}
      />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input value={query} onChange={(event) => setQuery(event.currentTarget.value)} placeholder="Cari kode, ID, produsen, atau asal" aria-label="Cari batch" className="h-11 bg-card pl-10" />
        </div>
        <label className="sr-only" htmlFor="batch-status-filter">Filter status</label>
        <select
          id="batch-status-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.currentTarget.value as "Semua status" | AuthenticityStatus)}
          className="h-11 min-w-44 rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
        >
          <option>Semua status</option>
          {authenticityStatuses.map((status) => <option key={status}>{status}</option>)}
        </select>
        <Button variant="outline" className="h-11" disabled>
          <Download aria-hidden="true" /> Ekspor
        </Button>
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground"><span className="font-semibold text-foreground">{filteredBatches.length}</span> batch ditemukan</p>
        <DemoNote />
      </div>
      <BatchTable batches={filteredBatches} />
    </DashboardShell>
  );
}