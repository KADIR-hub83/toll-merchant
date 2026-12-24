'use client';
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Sun, Moon, LogOut } from 'lucide-react';
import { api } from '@/lib/api';

export const cx = (...a: any[]) => a.filter(Boolean).join(' ');
export const money = (v: any) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(Number(v || 0));
export const dt = (v: any) => v ? new Date(v).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) : '—';
export const dateOnly = (v: any) => v ? new Date(v).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const UserCtx = createContext<any>(null); export const useUser = () => useContext(UserCtx);

export function Shell({ appKey, brand, roles, nav, children }: { appKey: 'admin' | 'merchant'; brand: string; roles: string[]; nav: { href: string; label: string; icon: any; need?: (u: any) => boolean }[]; children: React.ReactNode }) {
  const router = useRouter(); const path = usePathname(); const [user, setUser] = useState<any>(null); const [theme, setTheme] = useState('dark');
  useEffect(() => {
    let saved = 'dark';
    try {
      saved = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
    } catch {}
    setTheme(saved);
    document.documentElement.dataset.theme = saved;
  }, []);
  useEffect(() => {
    api(`/auth/me?app=${appKey}`).then(r => roles.includes(r.user.role) ? setUser(r.user) : router.replace('/login')).catch(() => router.replace('/login'));
  }, []);
  const flip = () => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); document.documentElement.dataset.theme = t; try { localStorage.setItem('theme', t); } catch {} };
  const logout = async () => { await api(`/auth/logout?app=${appKey}`, { method: 'POST' }).catch(() => {}); router.replace('/login'); };
  if (!user) return <div className="grid min-h-screen place-items-center text-muted">Loading…</div>;
  const items = nav.filter(n => !n.need || n.need(user));
  return (
    <UserCtx.Provider value={user}>

<div className="min-h-screen md:flex">
  <aside className="border-b border-line bg-panel md:fixed md:inset-y-0 md:flex md:h-screen md:w-60 md:flex-col md:border-b-0 md:border-r">

    {/* Sidebar Header */}
    <div className="shrink-0 px-5 pb-4 pt-5">
      <div className="text-lg font-bold leading-tight">{brand}</div>
      <div className="mt-1 text-xs text-muted">
        {user.merchantName || user.title || user.role}
      </div>
      <div className="lane mt-4" />
    </div>

    {/* Independently Scrollable Navigation */}
    <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:min-h-0 md:flex-1 md:flex-col md:overflow-x-hidden md:overflow-y-auto">
      {items.map(n => {
        const on = n.href === '/' ? path === '/' : path.startsWith(n.href);
        const I = n.icon;

        return (
          <Link
            key={n.href}
            href={n.href}
            className={cx(
              'flex shrink-0 items-center gap-3 whitespace-nowrap rounded px-3 py-2 text-sm font-medium',
              on
                ? 'bg-accent text-onaccent'
                : 'text-muted hover:bg-raise hover:text-ink'
            )}
          >
            <I size={17} />
            {n.label}
          </Link>
        );
      })}
    </nav>

    {/* Fixed Sidebar Footer */}
    <div className="hidden shrink-0 items-center gap-2 border-t border-line bg-panel p-3 md:mt-auto md:flex">
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium">{user.name}</div>
        <div className="truncate text-xs text-muted">{user.username}</div>
      </div>

      <button
        aria-label="Toggle theme"
        onClick={flip}
        className="btn btn-ghost !p-2"
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <button
        aria-label="Sign out"
        onClick={logout}
        className="btn btn-ghost !p-2"
      >
        <LogOut size={16} />
      </button>
    </div>
  </aside>

  {/* Main Content */}
  <main className="min-w-0 flex-1 p-4 md:ml-60 md:p-8">
    <div className="mb-4 flex justify-end gap-2 md:hidden">
      <button onClick={flip} className="btn btn-ghost !p-2">
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>
      <button onClick={logout} className="btn btn-ghost !p-2">
        <LogOut size={16} />
      </button>
    </div>

    {children}
  </main>
</div>

    </UserCtx.Provider>
  );
}

export const PageHead = ({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3"><div><h1 className="text-2xl font-bold">{title}</h1>{sub && <p className="mt-1 max-w-2xl text-sm text-muted">{sub}</p>}</div>{action}</div>);
export const Card = ({ children, className, title, action }: any) => (
  <section className={cx('rounded-lg border border-line bg-panel', className)}>{(title || action) && <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3"><h2 className="text-sm font-semibold">{title}</h2>{action}</div>}{children}</section>);
export const Stat = ({ label, value, hint, tone }: { label: string; value: any; hint?: string; tone?: 'ok' | 'bad' }) => (
  <div className="rounded-lg border border-line bg-panel px-4 py-3.5"><div className="text-xs text-muted">{label}</div><div className={cx('num mt-1 text-2xl font-bold', tone === 'ok' && 'text-ok', tone === 'bad' && 'text-bad')}>{value}</div>{hint && <div className="mt-0.5 text-xs text-muted">{hint}</div>}</div>);
const TONES: Record<string, string> = { ACTIVE: 'ok', SUCCESS: 'ok', EXPIRING_SOON: 'warn', SUSPENDED: 'warn', INACTIVE: 'bad', DEACTIVATED: 'bad', EXPIRED: 'bad', FAILED: 'bad', NONE: 'muted' };
export const Badge = ({ v }: { v: string }) => { const t = TONES[v] || 'muted'; return <span className={cx('rounded-full px-2.5 py-0.5 text-xs font-semibold', t === 'ok' && 'bg-ok/15 text-ok', t === 'warn' && 'bg-warn/15 text-warn', t === 'bad' && 'bg-bad/15 text-bad', t === 'muted' && 'bg-raise text-muted')}>{String(v).replace('_', ' ').toLowerCase().replace(/^\w/, c => c.toUpperCase())}</span>; };
export const Table = ({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: string }) => {
  const rows = React.Children.count(children);
  return <div className="overflow-x-auto"><table className="w-full"><thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table>{!rows && <p className="px-4 py-8 text-center text-sm text-muted">{empty || 'Nothing here yet.'}</p>}</div>; };
export const Alert = ({ children }: any) => children ? <div role="alert" className="mb-3 rounded border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad">{children}</div> : null;
export const Field = ({ label, children }: any) => <label className="block"><span className="mb-1 block text-xs font-medium text-muted">{label}</span>{children}</label>;
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, []);
  return <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div role="dialog" aria-label={title} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-lg border border-line bg-panel p-5"><div className="mb-4 flex items-center justify-between"><h3 className="text-lg font-bold">{title}</h3><button onClick={onClose} className="btn btn-ghost !px-2 !py-1">Close</button></div>{children}</div></div>; }

export function useData<T = any>(fn: () => Promise<T>, deps: any[] = []) {
  const [data, setData] = useState<T | null>(null); const [error, setError] = useState(''); const [loading, setLoading] = useState(true);
  const load = useCallback(() => { setLoading(true); fn().then(d => { setData(d); setError(''); }).catch(e => setError(e.message)).finally(() => setLoading(false)); }, deps);
  useEffect(load, [load]); return { data, error, loading, reload: load };
}

// ---- date range ----
const istToday = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
const addDays = (d: string, n: number) => new Date(new Date(d + 'T00:00:00Z').getTime() + n * 86400e3).toISOString().slice(0, 10);
export const PRESETS = ['Today', 'Yesterday', 'Last 7 Days', 'Last 30 Days', 'This Month', 'Previous Month', 'Custom'] as const;
export function presetRange(p: string): { from: string; to: string } {
  const t = istToday(); const first = t.slice(0, 8) + '01';
  if (p === 'Yesterday') return { from: addDays(t, -1), to: addDays(t, -1) };
  if (p === 'Last 7 Days') return { from: addDays(t, -6), to: t };
  if (p === 'Last 30 Days') return { from: addDays(t, -29), to: t };
  if (p === 'This Month') return { from: first, to: t };
  if (p === 'Previous Month') { const e = addDays(first, -1); return { from: e.slice(0, 8) + '01', to: e }; }
  return { from: t, to: t };
}
export function RangeBar({ value, onChange }: { value: { from: string; to: string }; onChange: (r: { from: string; to: string }) => void }) {
  const [p, setP] = useState<string>('Today');
  return <div className="mb-5 flex flex-wrap items-center gap-2">
    {PRESETS.map(x => <button key={x} onClick={() => { setP(x); if (x !== 'Custom') onChange(presetRange(x)); }} className={cx('btn !py-1.5', p === x ? 'btn-primary' : 'btn-ghost')}>{x}</button>)}
    {p === 'Custom' && <><input aria-label="From date" type="date" className="input !w-auto" value={value.from} onChange={e => onChange({ ...value, from: e.target.value })} /><span className="text-muted">to</span><input aria-label="To date" type="date" className="input !w-auto" value={value.to} onChange={e => onChange({ ...value, to: e.target.value })} /></>}
  </div>;
}

export function BarChart({ data, height = 170 }: { data: { d: string; total: string }[]; height?: number }) {
  if (!data.length) return <p className="px-4 py-10 text-center text-sm text-muted">No successful collections in this range.</p>;
  const max = Math.max(...data.map(x => Number(x.total)), 1); const bw = Math.max(6, Math.min(40, 640 / data.length - 6));
  return <div className="overflow-x-auto px-4 py-4"><svg role="img" aria-label="Daily collection" width={Math.max(320, data.length * (bw + 6))} height={height + 26}>
    {data.map((x, i) => { const h = (Number(x.total) / max) * height; return <g key={x.d}><rect x={i * (bw + 6)} y={height - h} width={bw} height={h} rx="3" fill="rgb(var(--accent))"><title>{`${x.d}: ${money(x.total)}`}</title></rect>
      {(data.length <= 10 || i % Math.ceil(data.length / 8) === 0) && <text x={i * (bw + 6) + bw / 2} y={height + 16} textAnchor="middle" fontSize="10" fill="rgb(var(--muted))">{x.d.slice(5)}</text>}</g>; })}
  </svg></div>;
}

// Live countdown driven by the SERVER clock (offset = server_time - local time at fetch).
export function useCountdown(expiresAt?: string, serverTime?: string) {
  const [offset] = useState(() => serverTime ? new Date(serverTime).getTime() - Date.now() : 0); const [, tick] = useState(0);
  useEffect(() => { const i = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(i); }, []);
  if (!expiresAt) return null; const ms = new Date(expiresAt).getTime() - (Date.now() + offset); const abs = Math.abs(ms); const s = Math.floor(abs / 1000);
  return { expired: ms <= 0, d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
}
export function Countdown({ expiresAt, serverTime, big }: { expiresAt?: string; serverTime?: string; big?: boolean }) {
  const c = useCountdown(expiresAt, serverTime); if (!c) return <span className="text-muted">—</span>;
  const cell = (n: number, l: string) => <span className="inline-flex flex-col items-center"><span className={cx('num font-bold', big ? 'text-4xl' : 'text-sm')}>{String(n).padStart(2, '0')}</span><span className="text-[10px] text-muted">{l}</span></span>;
  return <span className={cx('inline-flex items-start gap-2', c.expired ? 'text-bad' : 'text-ink')}>{c.expired && <span className="mr-1 self-center text-xs font-semibold">Expired</span>}{cell(c.d, 'days')}{cell(c.h, 'hrs')}{cell(c.m, 'min')}{cell(c.s, 'sec')}</span>;
}
