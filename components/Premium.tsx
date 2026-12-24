'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const COLORS = ['124 58 237', '54 99 235', '56 150 105', '224 100 40', '217 54 79'];
export function Appearance() {
  const [open, setOpen] = useState(false);
  const set = (k: 'theme' | 'accent', v: string) => {
    if (k === 'theme') document.documentElement.dataset.theme = v; else document.documentElement.style.setProperty('--accent', v);
    try { localStorage.setItem(k, v); } catch {}
  };
  useEffect(() => { try { const a = localStorage.getItem('accent'); if (a) set('accent', a); } catch {} }, []);
  return <div className="fixed bottom-5 right-5 z-50">
    {open && <div className="rise mb-2 space-y-3 rounded-2xl border border-line bg-panel p-4 shadow-2xl">
      <div className="flex gap-2"><button className="btn btn-ghost" onClick={() => set('theme', 'light')}>Light</button><button className="btn btn-ghost" onClick={() => set('theme', 'dark')}>Dark</button></div>
      <div className="flex gap-2">{COLORS.map(c => <button key={c} aria-label={`Accent ${c}`} className="h-8 w-8 rounded-full ring-1 ring-line" style={{ background: `rgb(${c})` }} onClick={() => set('accent', c)} />)}</div>
    </div>}
    <button className="btn btn-primary ml-auto flex shadow-xl" onClick={() => setOpen(!open)}>Appearance</button>
  </div>;
}

function Count({ to, money }: { to: number; money?: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let id = 0; const start = performance.now();
    const step = (t: number) => { const p = Math.max(0, Math.min(1, (t - start) / 900)); setN(to * (1 - Math.pow(1 - p, 3))); if (p < 1) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [to]);
  return <>{money ? '₹' : ''}{n.toLocaleString('en-IN', { maximumFractionDigits: money ? 2 : 0 })}</>;
}

const TONES: Record<string, string> = { accent: 'var(--accent)', ok: 'var(--ok)', warn: 'var(--warn)', bad: 'var(--bad)' };
export type Item = [label: string, value: any, href: string, tone?: string, money?: boolean];
export function Boxes({ items }: { items: Item[] }) {
  return <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">{items.map(([label, value, href, tone = 'accent', money], i) =>
    <div key={label} className="rise" style={{ animationDelay: `${i * 70}ms` }}>
      <Link href={href} className="box" style={{ ['--c' as any]: TONES[tone] }}>
        <div className="flex justify-between text-xs font-semibold uppercase tracking-widest text-muted"><span>{label}</span><span>↗</span></div>
        <div className="mt-3 text-3xl font-extrabold"><Count to={Number(value || 0)} money={money} /></div>
      </Link>
    </div>)}</div>;
}