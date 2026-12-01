import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BadgeCheck,
  Boxes,
  ChartNoAxesCombined,
  CircleHelp,
  CircleX,
  ClipboardList,
  ExternalLink,
  House,
  Leaf,
  LogOut,
  Search,
  ShieldCheck,
  Sprout,
  Wallet,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  type AuthenticityStatus,
  type CoconutBatch,
  DEMO_PRODUCER,
  formatKilograms,
} from "@/lib/cocotrace-data";

interface WalletPublicKey {
  toString: () => string;
}

type PhantomEvent = "connect" | "disconnect" | "accountChanged";
type PhantomEventListener = (publicKey?: WalletPublicKey | null) => void;

interface PhantomSolanaProvider {
  isPhantom?: boolean;
  publicKey?: WalletPublicKey | null;
  connect: () => Promise<{ publicKey: WalletPublicKey }>;
  disconnect: () => Promise<void>;
  on?: (event: PhantomEvent, listener: PhantomEventListener) => void;
  off?: (event: PhantomEvent, listener: PhantomEventListener) => void;
}

declare global {
  interface Window {
    phantom?: { solana?: PhantomSolanaProvider };
    solana?: PhantomSolanaProvider;
  }
}

function getPhantomProvider() {
  const provider = window.phantom?.solana;
  if (provider?.isPhantom) return provider;
  const legacyProvider = window.solana;
  return legacyProvider?.isPhantom ? legacyProvider : undefined;
}

export function shortenWalletAddress(address: string) {
  return address.length > 12 ? `${address.slice(0, 4)}...${address.slice(-4)}` : address;
}

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 text-foreground" aria-label="CocoTrace beranda">
      <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Leaf className="size-5" aria-hidden="true" />
      </span>
      {!compact && (
        <span className="font-display text-xl font-semibold leading-none">
          Coco<span className="text-primary">Trace</span>
        </span>
      )}
    </Link>
  );
}

function WalletConnectControl() {
  const [walletAvailable, setWalletAvailable] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [walletError, setWalletError] = useState<string | null>(null);

  useEffect(() => {
    const provider = getPhantomProvider();
    setWalletAvailable(Boolean(provider));
    if (!provider) return;

    const syncAddress = () => setWalletAddress(provider.publicKey?.toString() ?? null);
    const clearAddress = () => setWalletAddress(null);
    const syncChangedAccount = (publicKey?: WalletPublicKey | null) => {
      setWalletAddress(publicKey?.toString() ?? null);
    };

    syncAddress();
    provider.on?.("connect", syncAddress);
    provider.on?.("disconnect", clearAddress);
    provider.on?.("accountChanged", syncChangedAccount);

    return () => {
      provider.off?.("connect", syncAddress);
      provider.off?.("disconnect", clearAddress);
      provider.off?.("accountChanged", syncChangedAccount);
    };
  }, []);

  async function connectWallet() {
    const provider = getPhantomProvider();
    if (!provider) {
      setWalletAvailable(false);
      setShowInstallGuide(true);
      setWalletError(null);
      return;
    }

    setWalletAvailable(true);
    setShowInstallGuide(false);
    setWalletError(null);
    setIsConnecting(true);
    try {
      const connection = await provider.connect();
      setWalletAddress(connection.publicKey.toString());
    } catch (error) {
      const wasRejected =
        typeof error === "object" && error !== null && "code" in error && error.code === 4001;
      setWalletError(wasRejected ? "Permintaan koneksi dibatalkan." : "Phantom tidak dapat dihubungkan. Coba lagi.");
    } finally {
      setIsConnecting(false);
    }
  }

  async function disconnectWallet() {
    const provider = getPhantomProvider();
    setWalletError(null);
    if (!provider) {
      setWalletAddress(null);
      return;
    }

    setIsConnecting(true);
    try {
      await provider.disconnect();
      setWalletAddress(null);
    } catch {
      setWalletError("Koneksi tidak dapat diputuskan. Coba lagi dari Phantom.");
    } finally {
      setIsConnecting(false);
    }
  }

  return (
    <div className="relative flex shrink-0 items-center">
      {walletAddress ? (
        <div className="flex items-center gap-1">
          <span className="inline-flex h-8 items-center gap-1.5 border border-border bg-secondary/60 px-2 text-xs font-mono text-foreground" aria-label={`Wallet ${walletAddress}`}>
            <Wallet className="size-3.5 text-primary" aria-hidden="true" />
            {shortenWalletAddress(walletAddress)}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Disconnect"
            title="Disconnect"
            onClick={() => void disconnectWallet()}
            disabled={isConnecting}
          >
            <LogOut aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <Button
          size="sm"
          className="px-2 text-[10px] sm:px-3 sm:text-xs"
          aria-label="Connect Phantom Wallet"
          title={walletAvailable ? "Connect Phantom Wallet" : "Phantom belum terdeteksi"}
          onClick={() => void connectWallet()}
          disabled={isConnecting}
        >
          <Wallet aria-hidden="true" />
          <span className="sm:hidden">Connect</span>
          <span className="hidden sm:inline">{isConnecting ? "Menghubungkan..." : "Connect Phantom Wallet"}</span>
        </Button>
      )}

      {showInstallGuide && (
        <div className="absolute right-0 top-full z-50 mt-2 w-[min(19rem,calc(100vw-1.5rem))] border border-border bg-popover p-4 text-left text-popover-foreground shadow-md" role="dialog" aria-label="Panduan memasang Phantom">
          <p className="text-sm font-semibold">Phantom belum terdeteksi</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Pasang ekstensi resmi Phantom, lalu muat ulang halaman untuk mencoba kembali.</p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <a className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline" href="https://phantom.com/download" target="_blank" rel="noreferrer">
              Unduh Phantom <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
            <Button variant="ghost" size="sm" onClick={() => setShowInstallGuide(false)}>Tutup</Button>
          </div>
        </div>
      )}

      {walletError && (
        <p className="absolute right-0 top-full z-50 mt-2 w-[min(19rem,calc(100vw-1.5rem))] border border-destructive/30 bg-popover px-3 py-2 text-xs text-destructive shadow-md" role="alert">
          {walletError}
        </p>
      )}
    </div>
  );
}

export function LandingHeader() {
  return (
    <header className="relative z-20 border-b border-border/70 bg-background/95">
      <div className="mx-auto grid min-h-16 max-w-7xl grid-cols-[1fr_auto] items-center gap-x-2 gap-y-2 px-3 py-2 sm:flex sm:h-16 sm:px-6 sm:py-0 lg:px-8">
        <BrandMark />
        <div className="col-span-2 flex w-full items-center justify-between gap-2 sm:ml-auto sm:w-auto sm:justify-end sm:gap-2">
          <nav className="flex items-center gap-0.5 sm:gap-2" aria-label="Navigasi utama">
          <Button variant="ghost" size="sm" className="px-1.5 text-[10px] sm:px-3 sm:text-sm" asChild>
            <Link to="/batches"><span className="sm:hidden">Batch</span><span className="hidden sm:inline">Daftar batch</span></Link>
          </Button>
          <Button variant="ghost" size="sm" className="px-1.5 text-[10px] sm:px-3 sm:text-sm" asChild>
            <Link to="/verify" search={{ code: "" }}>
              <span className="sm:hidden">Cek</span><span className="hidden sm:inline">Verifikasi</span>
            </Link>
          </Button>
          <Button size="sm" className="px-1.5 text-[10px] sm:px-4 sm:text-sm" asChild>
            <Link to="/admin"><span className="sm:hidden">Admin</span><span className="hidden sm:inline">Ruang admin</span><ArrowUpRight aria-hidden="true" /></Link>
          </Button>
          </nav>
          <WalletConnectControl />
        </div>
      </div>
    </header>
  );
}

export function StatusBadge({ status }: { status: AuthenticityStatus }) {
  const style =
    status === "Asli"
      ? "status-authentic"
      : status === "Perlu Cek"
        ? "status-review"
        : "status-invalid";
  const Icon = status === "Asli" ? BadgeCheck : status === "Perlu Cek" ? CircleHelp : CircleX;

  return (
    <Badge variant="outline" className={cn("gap-1.5 border-transparent px-2.5 py-1", style)}>
      <Icon className="size-3.5" aria-hidden="true" />
      {status}
    </Badge>
  );
}

export function DemoNote({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-start gap-2.5 text-sm text-muted-foreground", className)}>
      <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
      <p>
        Mode uji Devnet: atur jaringan di Phantom secara manual. Koneksi hanya menampilkan alamat publik; pencatatan hash tetap simulasi antarmuka, bukan transaksi blockchain nyata.
      </p>
    </div>
  );
}

export function PageTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-primary">{eyebrow}</p>
        <h1 className="font-display text-3xl font-semibold leading-tight text-foreground sm:text-4xl">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function StatTile({
  label,
  value,
  detail,
  icon: Icon,
  accent = false,
}: {
  label: string;
  value: string;
  detail: string;
  icon: typeof Boxes;
  accent?: boolean;
}) {
  return (
    <div className="flex min-h-32 items-start justify-between gap-4 border border-border bg-card p-5 shadow-sm">
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="mt-3 font-display text-3xl font-semibold leading-none text-foreground">{value}</p>
        <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
      </div>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", accent ? "bg-accent text-accent-foreground" : "bg-secondary text-secondary-foreground")}>
        <Icon className="size-5" aria-hidden="true" />
      </span>
    </div>
  );
}

export function BatchTable({ batches }: { batches: CoconutBatch[] }) {
  if (batches.length === 0) {
    return (
      <div className="border border-dashed border-border px-6 py-12 text-center">
        <Boxes className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
        <p className="mt-3 font-medium text-foreground">Belum ada batch yang cocok</p>
        <p className="mt-1 text-sm text-muted-foreground">Coba ubah kata pencarian atau filter status.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-border bg-card">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <thead className="bg-secondary/60 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <tr>
            <th className="px-4 py-3">Kode batch</th>
            <th className="px-4 py-3">Produsen</th>
            <th className="px-4 py-3">Asal</th>
            <th className="px-4 py-3">Tanggal uji</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Jumlah</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {batches.map((batch) => (
            <tr key={batch.id} className="transition-colors hover:bg-muted/50">
              <td className="px-4 py-4">
                <Link
                  to="/verify"
                  search={{ code: batch.batchCode }}
                  className="font-mono text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {batch.batchCode}
                </Link>
                <p className="mt-1 font-mono text-xs text-muted-foreground">{batch.verificationId}</p>
              </td>
              <td className="px-4 py-4 font-medium text-foreground">{batch.producer}</td>
              <td className="px-4 py-4 text-muted-foreground">{batch.origin}</td>
              <td className="px-4 py-4 text-muted-foreground">{batch.testedAt}</td>
              <td className="px-4 py-4"><StatusBadge status={batch.status} /></td>
              <td className="px-4 py-4 text-right tabular-nums text-foreground">{formatKilograms(batch.quantityKg)} kg</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type DashboardRole = "admin" | "producer";
type DashboardPath = "/admin" | "/batches" | "/partner" | "/partner/batches" | "/verify";
type DashboardNavItem = {
  label: string;
  to: DashboardPath;
  icon: typeof House;
};

const adminItems: DashboardNavItem[] = [
  { label: "Ringkasan", to: "/admin", icon: ChartNoAxesCombined },
  { label: "Daftar batch", to: "/batches", icon: ClipboardList },
  { label: "Verifikasi", to: "/verify", icon: Search },
];

const producerItems: DashboardNavItem[] = [
  { label: "Ringkasan", to: "/partner", icon: House },
  { label: "Batch saya", to: "/partner/batches", icon: Sprout },
  { label: "Verifikasi", to: "/verify", icon: Search },
];

function DashboardLink({
  item,
  active,
  mobile = false,
}: {
  item: DashboardNavItem;
  active: boolean;
  mobile?: boolean;
}) {
  const Icon = item.icon;
  const content = (
    <>
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className={mobile ? "text-[11px]" : "text-sm"}>{item.label}</span>
    </>
  );
  const className = cn(
    "gap-2.5 text-muted-foreground hover:bg-secondary hover:text-foreground",
    mobile ? "h-auto min-h-14 flex-col rounded-none px-2 py-2" : "h-10 w-full justify-start px-3",
    active && "bg-secondary font-semibold text-primary hover:bg-secondary hover:text-primary",
  );

  return (
    <Button variant="ghost" size="sm" className={className} asChild>
      {item.to === "/verify" ? (
        <Link to="/verify" search={{ code: "" }} aria-current={active ? "page" : undefined}>
          {content}
        </Link>
      ) : (
        <Link to={item.to} aria-current={active ? "page" : undefined}>
          {content}
        </Link>
      )}
    </Button>
  );
}

export function DashboardShell({ role, children }: { role: DashboardRole; children: ReactNode }) {
  const currentPath = useRouterState({ select: (router) => router.location.pathname });
  const items = role === "admin" ? adminItems : producerItems;
  const displayName = role === "admin" ? "Quality Control" : DEMO_PRODUCER;
  const dashboardTitle = role === "admin" ? "Ruang admin" : "Ruang mitra";

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border bg-card md:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <BrandMark />
        </div>
        <div className="px-5 pb-3 pt-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{dashboardTitle}</p>
        </div>
        <nav className="flex flex-col gap-1 px-3" aria-label="Navigasi dashboard">
          {items.map((item) => (
            <DashboardLink key={item.to} item={item} active={currentPath === item.to} />
          ))}
        </nav>
        <div className="mt-auto border-t border-border p-4">
          <div className="flex items-center gap-3 rounded-lg bg-secondary/60 p-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              {role === "admin" ? <ShieldCheck className="size-4" /> : <Sprout className="size-4" />}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
              <p className="text-xs text-muted-foreground">Akun demo</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="md:pl-64">
        <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-border bg-background/95 px-3 py-2 backdrop-blur sm:px-6 md:h-16 md:flex-nowrap md:py-0 lg:px-8">
          <div className="md:hidden"><BrandMark /></div>
          <div className="hidden items-center gap-2 md:flex">
            <span className="size-2 rounded-full bg-authentic" aria-hidden="true" />
            <span className="text-sm text-muted-foreground">Data simulasi aktif</span>
          </div>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            <span className="hidden text-sm font-medium text-foreground sm:inline">{displayName}</span>
            <WalletConnectControl />
            <Button variant="outline" size="sm" asChild>
              <Link to="/" aria-label="Lihat beranda" title="Lihat beranda"><House className="sm:hidden" aria-hidden="true" /><span className="hidden sm:inline">Lihat beranda</span></Link>
            </Button>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 pb-24 pt-7 sm:px-6 sm:pt-9 md:pb-10 lg:px-8">
          {children}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-border bg-card/95 px-2 pb-[env(safe-area-inset-bottom)] pt-1 backdrop-blur md:hidden" aria-label="Navigasi dashboard mobile">
        {items.map((item) => (
          <DashboardLink key={item.to} item={item} active={currentPath === item.to} mobile />
        ))}
      </nav>
    </div>
  );
}

export function CardHeading({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
      <div>
        <h2 className="font-semibold text-foreground">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function RouteShortcut({ to, children }: { to: "/batches" | "/partner/batches"; children: ReactNode }) {
  return (
    <Button variant="ghost" size="sm" className="text-primary" asChild>
      <Link to={to}>{children}<ArrowUpRight aria-hidden="true" /></Link>
    </Button>
  );
}