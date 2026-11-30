import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, BadgeCheck, Boxes, ChartNoAxesCombined, CircleHelp, MapPin, Sprout } from "lucide-react";

import { BatchTable, CardHeading, DashboardShell, DemoNote, PageTitle, StatTile } from "@/components/cocotrace-ui";
import { Button } from "@/components/ui/button";
import { useCocoTrace } from "@/components/cocotrace-context";
import { DEMO_PRODUCER, formatKilograms } from "@/lib/cocotrace-data";

export const Route = createFileRoute("/partner")({
  head: () => ({
    meta: [
      { title: "Dashboard Mitra Produsen | CocoTrace" },
      { name: "description", content: "Ringkasan batch, volume, dan status hasil uji untuk mitra produsen demo CocoTrace." },
      { property: "og:title", content: "Dashboard Mitra Produsen | CocoTrace" },
      { property: "og:description", content: "Ringkasan batch, volume, dan status hasil uji untuk mitra produsen demo CocoTrace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnerDashboard,
});

const volumeData = [
  { month: "Jun", kg: 160 },
  { month: "Jul", kg: 240 },
  { month: "Agu", kg: 195 },
  { month: "Sep", kg: 315 },
  { month: "Okt", kg: 280 },
  { month: "Nov", kg: 340 },
];

function PartnerDashboard() {
  const { batches } = useCocoTrace();
  const mine = batches.filter((batch) => batch.producer === DEMO_PRODUCER);
  const authenticCount = mine.filter((batch) => batch.status === "Asli").length;
  const needsReview = mine.filter((batch) => batch.status === "Perlu Cek").length;
  const totalKg = mine.reduce((sum, batch) => sum + batch.quantityKg, 0);

  return (
    <DashboardShell role="producer">
      <PageTitle
        eyebrow="Portal mitra · Akun demo"
        title="Selamat datang, Mitra Tani Cianjur"
        description="Pantau catatan gula kelapa yang tercatat atas nama mitra demo ini."
        action={<Button variant="outline" asChild><Link to="/partner/batches">Lihat batch saya <ArrowRight aria-hidden="true" /></Link></Button>}
      />
      <div className="mb-5 flex items-center gap-2 text-sm text-muted-foreground"><MapPin className="size-4 text-primary" aria-hidden="true" /> Cianjur, Jawa Barat</div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Batch milik mitra" value={String(mine.length)} detail="Data milik akun demo" icon={Boxes} />
        <StatTile label="Berstatus asli" value={String(authenticCount)} detail="Hasil uji tercatat" icon={BadgeCheck} accent />
        <StatTile label="Perlu pemeriksaan" value={String(needsReview)} detail="Butuh tindak lanjut" icon={CircleHelp} />
        <StatTile label="Volume terdata" value={`${formatKilograms(totalKg)} kg`} detail="Akumulasi batch demo" icon={Sprout} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="border border-border bg-card">
          <CardHeading title="Volume batch" description="Kilogram yang tercatat per bulan · demo" />
          <div className="h-64 px-3 py-5 sm:px-5">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={volumeData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ backgroundColor: "var(--card)", borderColor: "var(--border)", borderRadius: 8 }} />
                <Bar dataKey="kg" name="Kilogram" fill="var(--chart-2)" radius={[4, 4, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="flex flex-col justify-between border border-border bg-secondary/45 p-5 sm:p-6">
          <div>
            <span className="grid size-10 place-items-center rounded-lg bg-card text-primary"><ChartNoAxesCombined className="size-5" aria-hidden="true" /></span>
            <h2 className="mt-4 font-display text-2xl font-semibold text-foreground">Catatan uji tersedia</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Setiap batch menampilkan kode, wilayah asal, status keaslian, dan parameter uji.</p>
          </div>
          <Button className="mt-6 w-fit" asChild><Link to="/partner/batches">Buka batch saya <ArrowRight aria-hidden="true" /></Link></Button>
        </section>
      </div>

      <section className="mt-5 border border-border bg-card">
        <CardHeading
          title="Batch terbaru milik saya"
          description="Daftar batch yang terhubung ke mitra demo ini"
          action={<Button variant="ghost" size="sm" className="text-primary" asChild><Link to="/partner/batches">Semua batch <ArrowRight aria-hidden="true" /></Link></Button>}
        />
        <BatchTable batches={mine.slice(0, 4)} />
      </section>
      <DemoNote className="mt-5" />
    </DashboardShell>
  );
}