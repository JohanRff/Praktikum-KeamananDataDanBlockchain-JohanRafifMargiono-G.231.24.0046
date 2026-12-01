import { useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, Boxes, ChartNoAxesCombined, CircleHelp, Plus, ShieldCheck } from "lucide-react";

import { BatchTable, CardHeading, DashboardShell, DemoNote, PageTitle, StatTile } from "@/components/cocotrace-ui";
import { useCocoTrace } from "@/components/cocotrace-context";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { authenticityStatuses, findBatchByCodeOrVerificationId, type AuthenticityStatus } from "@/lib/cocotrace-data";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Dashboard Admin | CocoTrace" },
      { name: "description", content: "Ringkasan batch demo, hasil uji keaslian, dan pencatatan batch CocoTrace." },
      { property: "og:title", content: "Dashboard Admin | CocoTrace" },
      { property: "og:description", content: "Ringkasan batch demo, hasil uji keaslian, dan pencatatan batch CocoTrace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminDashboard,
});

const chartData = [
  { month: "Jun", value: 12 },
  { month: "Jul", value: 18 },
  { month: "Agu", value: 15 },
  { month: "Sep", value: 24 },
  { month: "Okt", value: 21 },
  { month: "Nov", value: 29 },
];

function AdminDashboard() {
  const { batches, addBatch } = useCocoTrace();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [batchCode, setBatchCode] = useState("");
  const [producer, setProducer] = useState("Mitra Tani Cianjur");
  const [origin, setOrigin] = useState("Cianjur, Jawa Barat");
  const [quantityKg, setQuantityKg] = useState("300");
  const [moisturePct, setMoisturePct] = useState("2.8");
  const [sucrosePct, setSucrosePct] = useState("91.0");
  const [purityPct, setPurityPct] = useState("97.5");
  const [status, setStatus] = useState<AuthenticityStatus>("Asli");
  const [formError, setFormError] = useState("");
  const [createdCode, setCreatedCode] = useState("");

  const validCount = batches.filter((batch) => batch.status === "Asli").length;
  const reviewCount = batches.filter((batch) => batch.status === "Perlu Cek").length;
  const invalidCount = batches.filter((batch) => batch.status === "Tidak Valid").length;
  const totalKg = batches.reduce((sum, batch) => sum + batch.quantityKg, 0);

  function submitBatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedCode = batchCode.trim().toUpperCase();
    if (findBatchByCodeOrVerificationId(batches, normalizedCode)) {
      setFormError("Kode batch tersebut sudah ada dalam data demo.");
      return;
    }

    addBatch({
      batchCode: normalizedCode,
      producer: producer.trim(),
      origin: origin.trim(),
      quantityKg: Number(quantityKg),
      moisturePct: Number(moisturePct),
      sucrosePct: Number(sucrosePct),
      purityPct: Number(purityPct),
      status,
    });
    setCreatedCode(normalizedCode);
    setBatchCode("");
    setFormError("");
    setDialogOpen(false);
  }

  return (
    <DashboardShell role="admin">
      <PageTitle
        eyebrow="Quality control · Data demo"
        title="Ringkasan kualitas"
        description="Pantau catatan pengujian dan tambahkan batch contoh untuk mitra produsen."
        action={
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <Button onClick={() => { setFormError(""); setDialogOpen(true); }}><Plus aria-hidden="true" /> Tambah batch</Button>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Catat batch demo</DialogTitle>
                <DialogDescription>Data contoh hanya tersimpan selama prototipe terbuka dan tidak dikirim ke blockchain.</DialogDescription>
              </DialogHeader>
              <form onSubmit={submitBatch} className="grid gap-4 pt-2 sm:grid-cols-2">
                <Field label="Kode batch" htmlFor="new-batch-code">
                  <Input id="new-batch-code" required value={batchCode} onChange={(event) => setBatchCode(event.currentTarget.value)} placeholder="CT-2026-032" />
                </Field>
                <Field label="Mitra produsen" htmlFor="new-batch-producer">
                  <Input id="new-batch-producer" required value={producer} onChange={(event) => setProducer(event.currentTarget.value)} />
                </Field>
                <Field label="Wilayah asal" htmlFor="new-batch-origin">
                  <Input id="new-batch-origin" required value={origin} onChange={(event) => setOrigin(event.currentTarget.value)} />
                </Field>
                <Field label="Jumlah (kg)" htmlFor="new-batch-quantity">
                  <Input id="new-batch-quantity" type="number" min="1" required value={quantityKg} onChange={(event) => setQuantityKg(event.currentTarget.value)} />
                </Field>
                <Field label="Kadar air (%)" htmlFor="new-batch-moisture">
                  <Input id="new-batch-moisture" type="number" min="0" max="100" step="0.1" required value={moisturePct} onChange={(event) => setMoisturePct(event.currentTarget.value)} />
                </Field>
                <Field label="Sukrosa (%)" htmlFor="new-batch-sucrose">
                  <Input id="new-batch-sucrose" type="number" min="0" max="100" step="0.1" required value={sucrosePct} onChange={(event) => setSucrosePct(event.currentTarget.value)} />
                </Field>
                <Field label="Kemurnian (%)" htmlFor="new-batch-purity">
                  <Input id="new-batch-purity" type="number" min="0" max="100" step="0.1" required value={purityPct} onChange={(event) => setPurityPct(event.currentTarget.value)} />
                </Field>
                <Field label="Status keaslian" htmlFor="new-batch-status">
                  <select
                    id="new-batch-status"
                    value={status}
                    onChange={(event) => setStatus(event.currentTarget.value as AuthenticityStatus)}
                    className="h-9 w-full rounded-md border border-input bg-card px-3 text-sm text-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    {authenticityStatuses.map((item) => <option key={item}>{item}</option>)}
                  </select>
                </Field>
                {formError && <p className="text-sm text-destructive sm:col-span-2" role="alert">{formError}</p>}
                <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>Batal</Button>
                  <Button type="submit">Simpan data demo</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {createdCode && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border border-authentic/25 bg-authentic/10 px-4 py-3 text-sm text-foreground" role="status">
          <span><strong>{createdCode}</strong> ditambahkan ke data demo.</span>
          <Button variant="ghost" size="sm" className="text-primary" asChild><Link to="/batches">Lihat daftar <ArrowRight aria-hidden="true" /></Link></Button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Total batch" value={String(batches.length)} detail={`${totalKg.toLocaleString("id-ID")} kg tercatat`} icon={Boxes} />
        <StatTile label="Berstatus asli" value={String(validCount)} detail="Hasil uji memenuhi contoh kriteria" icon={ShieldCheck} accent />
        <StatTile label="Perlu pemeriksaan" value={String(reviewCount)} detail="Ditandai untuk tindak lanjut" icon={CircleHelp} />
        <StatTile label="Tidak valid" value={String(invalidCount)} detail="Status hasil uji pada data demo" icon={ChartNoAxesCombined} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <section className="border border-border bg-card">
          <CardHeading title="Aktivitas pengujian" description="Jumlah batch uji bulanan · data demo" />
          <div className="h-64 px-3 py-5 sm:px-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", borderRadius: 8 }} />
                <Bar dataKey="value" name="Batch uji" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="flex flex-col justify-between border border-border bg-secondary/45 p-5 sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary">Catatan prototipe</p>
            <h2 className="mt-3 font-display text-2xl font-semibold text-foreground">Pencatatan yang mudah ditelusuri.</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">Batch baru langsung muncul di registri dan hasil pencarian selama sesi demo ini.</p>
          </div>
          <DemoNote className="mt-6" />
        </section>
      </div>

      <section className="mt-5 border border-border bg-card">
        <CardHeading
          title="Batch terbaru"
          description="Catatan uji yang baru dimasukkan"
          action={<Button variant="ghost" size="sm" className="text-primary" asChild><Link to="/batches">Semua batch <ArrowRight aria-hidden="true" /></Link></Button>}
        />
        <BatchTable batches={batches.slice(0, 5)} />
      </section>
    </DashboardShell>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">{label}</label>
      {children}
    </div>
  );
}