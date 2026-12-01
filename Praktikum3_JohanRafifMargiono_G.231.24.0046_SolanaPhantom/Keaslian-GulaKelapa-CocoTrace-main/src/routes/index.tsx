import { useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowDownRight, ArrowRight, BadgeCheck, Boxes, FlaskConical, Leaf, Search, ShieldCheck, Sprout } from "lucide-react";

import coconutSugarImage from "@/assets/cocotrace-coconut-sugar.jpg";
import { BatchTable, DemoNote, LandingHeader } from "@/components/cocotrace-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCocoTrace } from "@/components/cocotrace-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CocoTrace | Jejak gula kelapa yang bisa dicek" },
      { name: "description", content: "Periksa asal dan hasil uji batch gula kelapa melalui kode verifikasi CocoTrace." },
      { property: "og:title", content: "CocoTrace | Jejak gula kelapa yang bisa dicek" },
      { property: "og:description", content: "Periksa asal dan hasil uji batch gula kelapa melalui kode verifikasi CocoTrace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { batches } = useCocoTrace();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const authenticCount = batches.filter((batch) => batch.status === "Asli").length;
  const totalKg = batches.reduce((sum, batch) => sum + batch.quantityKg, 0);

  function submitLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void navigate({ to: "/verify", search: { code: query.trim() } });
  }

  return (
    <div className="min-h-screen bg-background">
      <LandingHeader />
      <main>
        <section className="relative isolate flex min-h-[420px] overflow-hidden sm:min-h-[520px]">
          <img
            src={coconutSugarImage}
            alt="Gula kelapa dan gula semut di lingkungan produksi kebun kelapa"
            width={1536}
            height={1024}
            fetchPriority="high"
            className="absolute inset-0 size-full object-cover object-[62%_50%]"
          />
          <div className="hero-scrim absolute inset-0" />
          <div className="relative z-10 mx-auto flex w-full max-w-7xl items-center px-4 py-8 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-hero-foreground/90">
                <Leaf className="size-4" aria-hidden="true" />
                Jejak gula kelapa, dari kebun sampai ke tanganmu
              </p>
              <h1 className="max-w-2xl font-display text-[2.55rem] font-semibold leading-[1.04] text-hero-foreground sm:text-6xl">
                Kenali keaslian gula kelapa dari setiap batch.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-7 text-hero-foreground/90 sm:text-lg">
                Telusuri asal produsen dan hasil uji produk dengan satu kode verifikasi.
              </p>
              <form onSubmit={submitLookup} className="mt-6 flex max-w-xl flex-col gap-2 sm:flex-row">
                <label className="sr-only" htmlFor="landing-batch-search">Kode batch atau ID verifikasi</label>
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                  <Input
                    id="landing-batch-search"
                    value={query}
                    onChange={(event) => setQuery(event.currentTarget.value)}
                    placeholder="Masukkan kode batch atau ID verifikasi"
                    className="h-12 border-border bg-card pl-11 text-foreground placeholder:text-muted-foreground"
                  />
                </div>
                <Button type="submit" size="lg" className="h-12 px-5">
                  Periksa produk <ArrowRight aria-hidden="true" />
                </Button>
              </form>
              <p className="mt-3 text-xs text-hero-foreground/80">
                Contoh kode: <span className="font-mono">CT-2026-031</span> atau <span className="font-mono">CTC-V-8F21</span>
              </p>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-card" aria-label="Ringkasan data demo">
          <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-y divide-border px-4 sm:grid-cols-4 sm:divide-y-0 sm:px-6 lg:px-8">
            <div className="px-4 py-5 sm:px-6">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Batch tercatat</p>
              <p className="mt-1 font-display text-2xl font-semibold text-foreground">{batches.length}</p>
            </div>
            <div className="px-4 py-5 sm:px-6">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Berstatus asli</p>
              <p className="mt-1 font-display text-2xl font-semibold text-authentic">{authenticCount}</p>
            </div>
            <div className="border-l-0 px-4 py-5 sm:border-l sm:px-6">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Mitra produsen</p>
              <p className="mt-1 font-display text-2xl font-semibold text-foreground">3</p>
            </div>
            <div className="px-4 py-5 sm:px-6">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Volume tercatat</p>
              <p className="mt-1 font-display text-2xl font-semibold text-foreground">{totalKg.toLocaleString("id-ID")} <span className="font-sans text-sm font-medium">kg</span></p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Rantai yang tercatat</p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-foreground">Transparan di setiap tahap.</h2>
            </div>
            <DemoNote className="max-w-lg" />
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <article className="border border-border bg-card p-5">
              <span className="grid size-10 place-items-center rounded-lg bg-secondary text-secondary-foreground"><Sprout className="size-5" aria-hidden="true" /></span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">01 · Produsen</p>
              <h3 className="mt-1 font-display text-xl font-semibold text-foreground">Asal yang tercatat</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Informasi mitra dan wilayah asal untuk setiap batch gula kelapa.</p>
            </article>
            <article className="border border-border bg-card p-5">
              <span className="grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground"><FlaskConical className="size-5" aria-hidden="true" /></span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">02 · Pengujian</p>
              <h3 className="mt-1 font-display text-xl font-semibold text-foreground">Hasil yang terbuka</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Status keaslian dan parameter uji tersaji dalam satu ringkasan.</p>
            </article>
            <article className="border border-border bg-card p-5">
              <span className="grid size-10 place-items-center rounded-lg bg-muted text-primary"><ShieldCheck className="size-5" aria-hidden="true" /></span>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">03 · Verifikasi</p>
              <h3 className="mt-1 font-display text-xl font-semibold text-foreground">Mudah diperiksa</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Pembeli dapat mencari batch melalui kode atau ID verifikasi.</p>
            </article>
          </div>
        </section>

        <section className="border-y border-border bg-secondary/45">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Catatan terbaru</p>
                <h2 className="mt-2 font-display text-2xl font-semibold text-foreground sm:text-3xl">Batch yang baru diuji</h2>
              </div>
              <Button variant="ghost" className="shrink-0 text-primary" asChild>
                <Link to="/batches">Semua batch <ArrowDownRight aria-hidden="true" /></Link>
              </Button>
            </div>
            <BatchTable batches={batches.slice(0, 3)} />
            <div className="mt-4 flex items-center justify-between gap-4">
              <DemoNote />
              <Button variant="outline" size="sm" className="hidden sm:inline-flex" asChild>
                <Link to="/partner">Dashboard mitra <ArrowRight aria-hidden="true" /></Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground"><BadgeCheck className="size-5" aria-hidden="true" /></span>
            <div>
              <h2 className="font-semibold text-foreground">Lihat jejak batch berikutnya.</h2>
              <p className="mt-1 text-sm text-muted-foreground">Data yang ditampilkan adalah contoh untuk prototipe CocoTrace.</p>
            </div>
          </div>
          <Button variant="outline" asChild>
            <Link to="/verify" search={{ code: "" }}>Buka verifikasi <ArrowRight aria-hidden="true" /></Link>
          </Button>
        </section>
      </main>
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>© 2026 CocoTrace · Prototipe data demonstrasi</span>
          <span className="inline-flex items-center gap-2"><Boxes className="size-3.5" aria-hidden="true" /> Tidak ada transaksi blockchain nyata</span>
        </div>
      </footer>
    </div>
  );
}