'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { Alert, Card, PageHead, Table, useData } from '@/components/ui';
export default function Rates() {
  const { data, error, reload } = useData(() => api('/merchant/rates')); const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const save = async (category: string, amount: string) => { setErr(''); setMsg(''); try { await api('/merchant/rates', { method: 'PUT', body: { category, amount } }); setMsg(`${category} saved`); reload(); } catch (x: any) { setErr(x.message); } };
  return <><PageHead title="Toll rates" sub="Changes apply to the next vehicle at every booth. Past transactions keep the amount they were charged." /><Alert>{error || err}</Alert>{msg && <p className="mb-3 text-sm text-ok">{msg}</p>}
    <Card className="max-w-2xl"><Table head={['Vehicle category', 'Toll (INR)', '']}>{(data || []).map((r: any) => <Row key={r.category} r={r} save={save} />)}</Table></Card></>;
}
function Row({ r, save }: any) { const [v, setV] = useState(r.amount); return <tr><td>{r.category}</td><td><input aria-label={`Toll for ${r.category}`} type="number" min="0" step="0.01" value={v} onChange={e => setV(e.target.value)} className="input !w-32" /></td><td className="text-right"><button className="btn btn-ghost !py-1" disabled={v === r.amount} onClick={() => save(r.category, v)}>Save</button></td></tr>; }
