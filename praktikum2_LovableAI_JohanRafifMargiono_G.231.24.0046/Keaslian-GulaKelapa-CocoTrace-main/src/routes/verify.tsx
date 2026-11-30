import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, CircleHelp, CircleX, Search, ShieldCheck } from "lucide-react";

import { DemoNote, LandingHeader, StatusBadge } from "@/components/cocotrace-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCocoTrace } from "@/components/cocotrace-context";
import { findBatchByCodeOrVerificationId } from "@/lib/cocotrace-data";

export const Route = createFileRoute("/verify")({
  validateSearch: (search: Record<string, unknown>): { code?: string } => {
    const code = search["code"];
    return typeof code === "string" ? { code } : {};
  },
  head: () => ({
    meta: [
      { title: "Verifikasi Keaslian Gula Kelapa | CocoTrace" },
      { name: "description", content: "Periksa kode batch atau ID verifikasi gula kelapa pada prototipe CocoTrace." },
      { property: "og:title", content: "Verifikasi Keaslian Gula Kelapa | CocoTrace" },
      { property: "og:description", content: "Periksa kode batch atau ID verifikasi gula kelapa pada prototipe CocoTrace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VerifyPage,
});

function VerifyPage() {
  const { code } = Route.useSearch();
  const { batches } = useCocoTrace();
  const navigate = useNavigate({ from: "/verify" });
  const [query, setQuery] = useState(code ?? "");
  const [attempted, setAttempted] = useState(Boolean(code));

  useEffect(() => {
    setQuery(code ?? "");
    setAttempted(Boolean(code));
  }, [code]);

  const result = attempted ? findBatchByCodeOrVerificationId(batches, query) : undefined;

  function searchFor(value: string) {
    const normalized = value.trim();
    setQuery(normalized);
    setAttempted(normalized.length > 0);
    void navigate({ to: "/verify", search: { code: normalized } });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    searchFor(query);
  }

  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Pemeriksaan publik</p>
          <h1 className="mt-3 font-display text-3xl font-semibold text-foreground sm:text-5xl">Verifikasi keaslian batch</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
            Masukkan kode pada produk atau ID verifikasi untuk melihat catatan asal dan hasil uji demo.
          </p>
          <form onSubmit={submit} className="mx-auto mt-7 flex max-w-2xl flex-col gap-2 sm:flex-row">
            <label htmlFor="verify-code" className="sr-only">Kode batch atau ID verifikasi</label>
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input
                id="verify-code"
                value={query}
                onChange={(event) => setQuery(event.currentTarget.value)}
                placeholder="Contoh: CT-2026-031"
                className="h-12 bg-card pl-11"
              />
            </div>
            <Button type="submit" size="lg" className="h-12 px-5">Cari batch <ArrowRight aria-hidden="true" /></Button>
          </form>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs text-muted-foreground">
            <span>Coba kode demo:</span>
            {batches.slice(0, 2).map((batch) => (
              <Button key={batch.id} variant="ghost" size="sm" className="h-7 px-2 font-mono text-primary" onClick={() => searchFor(batch.verificationId)}>
                {batch.verificationId}
              </Button>
            ))}
          </div>
        </div>

        {result ? (
          <section className="mx-auto mt-9 max-w-3xl border border-border bg-card shadow-sm" aria-live="polite">
            <div className="flex flex-col gap-4 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Hasil verifikasi demo</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-foreground">{result.batchCode}</h2>
                <p className="mt-1 font-mono text-sm text-muted-foreground">{result.verificationId}</p>
              </div>
              <StatusBadge status={result.status} />
            </div>
            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Produsen</p>
                <p className="mt-1 font-medium text-foreground">{result.producer}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Wilayah asal</p>
                <p className="mt-1 font-medium text-foreground">{result.origin}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Tanggal uji</p>
                <p className="mt-1 font-medium text-foreground">{result.testedAt}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Jumlah batch</p>
                <p className="mt-1 font-medium text-foreground">{result.quantityKg.toLocaleString("id-ID")} kg</p>
              </div>
            </div>
            <div className="border-y border-border bg-secondary/45 px-5 py-5 sm:px-7">
              <div className="mb-3 flex items-center gap-2">
                <FlaskIcon status={result.status} />
                <h3 className="font-semibold text-foreground">Ringkasan hasil uji</h3>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <QualityValue label="Kadar air" value={`${result.moisturePct}%`} />
                <QualityValue label="Sukrosa" value={`${result.sucrosePct}%`} />
                <QualityValue label="Kemurnian" value={`${result.purityPct}%`} />
              </div>
            </div>
            <div className="flex flex-col gap-2 p-5 sm:px-7">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Hash simulasi antarmuka</p>
              <p className="break-all font-mono text-sm text-foreground">{result.simulatedHash}</p>
            </div>
          </section>
        ) : attempted ? (
          <section className="mx-auto mt-9 max-w-3xl border border-border bg-card p-6 text-center sm:p-10" aria-live="polite">
            <CircleHelp className="mx-auto size-9 text-review" aria-hidden="true" />
            <h2 className="mt-3 font-display text-2xl font-semibold text-foreground">Kode belum ditemukan</h2>
            <p className="mt-2 text-sm text-muted-foreground">Periksa kembali penulisan kode batch atau ID verifikasi.</p>
          </section>
        ) : (
          <section className="mx-auto mt-9 max-w-3xl border border-dashed border-border bg-card/60 p-6 text-center sm:p-10">
            <ShieldCheck className="mx-auto size-9 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-display text-2xl font-semibold text-foreground">Catatan produk tampil di sini</h2>
            <p className="mt-2 text-sm text-muted-foreground">Hasil contoh tersedia untuk status Asli, Perlu Cek, dan Tidak Valid.</p>
          </section>
        )}
        <div className="mx-auto mt-6 max-w-3xl"><DemoNote /></div>
      </main>
    </div>
  );
}

function FlaskIcon({ status }: { status: "Asli" | "Perlu Cek" | "Tidak Valid" }) {
  if (status === "Asli") return <Check className="size-4 text-authentic" aria-hidden="true" />;
  if (status === "Perlu Cek") return <CircleHelp className="size-4 text-review" aria-hidden="true" />;
  return <CircleX className="size-4 text-invalid" aria-hidden="true" />;
}

function QualityValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-border bg-card p-3 sm:p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-xl font-semibold text-foreground sm:text-2xl">{value}</p>
    </div>
  );
}