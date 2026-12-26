'use client';
// Shared by the Merchant panel (base = /merchant) and the Super Admin panel (base = /admin/merchants/:id).
import React, { useState } from 'react';
import { api, API } from '@/lib/api';
import { Alert, Badge, BarChart, Card, Field, Modal, RangeBar, Stat, Table, dt, money, presetRange, useData } from './ui';

export function DashboardView({ base }: { base: string }) {
  const [range, setRange] = useState(presetRange('Today'));
  const { data: d, error } = useData(() => api(`${base}/dashboard?from=${range.from}&to=${range.to}`), [base, range.from, range.to]);
  return <>
    <RangeBar value={range} onChange={setRange} /><Alert>{error}</Alert>
    {d && <>
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total toll collection" value={money(d.lifetime)} hint="All time" />
        <Stat label="Today's collection" value={money(d.today)} /><Stat label="Yesterday's collection" value={money(d.yesterday)} />
        <Stat label="Total vehicles crossed" value={d.vehiclesLifetime} hint="All time" />
      </div>
      <p className="mb-2 text-sm font-semibold">Selected range</p>
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Collection" value={money(d.totals.total)} /><Stat label="Cash" value={money(d.totals.cash)} /><Stat label="Non-cash" value={money(d.totals.online)} />
        <Stat label="Successful transactions" value={d.totals.ok} tone="ok" /><Stat label="Failed transactions" value={d.totals.failed} tone={d.totals.failed ? 'bad' : undefined} />
        <Stat label="Active booths" value={d.booths.active} /><Stat label="Inactive booths" value={d.booths.inactive} /><Stat label="Employees" value={d.employees} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card title="Collection by day" className="lg:col-span-2"><BarChart data={d.daily} /></Card>
        <Card title="By vehicle category"><Table head={['Category', 'Vehicles', 'Amount']} empty="No collections yet.">{d.byCategory.map((c: any) => <tr key={c.category}><td>{c.category}</td><td className="num">{c.n}</td><td className="num">{money(c.total)}</td></tr>)}</Table></Card>
      </div></>}
  </>;
}

export function BoothsPanel({ base }: { base: string }) {
  const { data, error, reload } = useData(() => api(`${base}/booths`), [base]); const [edit, setEdit] = useState<any>(null); const [err, setErr] = useState('');
  const save = async (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as any; setErr('');
    try { edit.id ? await api(`${base}/booths/${edit.id}`, { method: 'PATCH', body: f }) : await api(`${base}/booths`, { method: 'POST', body: f }); setEdit(null); reload(); } catch (x: any) { setErr(x.message); } };
  const toggle = async (b: any) => { try { await api(`${base}/booths/${b.id}`, { method: 'PATCH', body: { status: b.status === 'ACTIVE' ? 'DEACTIVATED' : 'ACTIVE' } }); reload(); } catch (x: any) { alert(x.message); } };
  return <Card title="Toll booths" action={<button className="btn btn-primary" onClick={() => { setErr(''); setEdit({}); }}>Add booth</button>}>
    <Alert>{error}</Alert>
    <Table head={['Booth', 'Location', 'Status', 'Revenue', 'Vehicles', 'Employees', 'Last activity', 'Created', '']} empty="No booths yet. Add the first booth to start collecting.">
      {(data || []).map((b: any) => <tr key={b.id}><td><b>{b.number}</b> <span className="text-muted">{b.name}</span></td><td>{b.location || '—'}</td><td><Badge v={b.status} /></td><td className="num">{money(b.revenue)}</td><td className="num">{b.vehicles}</td><td className="num">{b.employees}</td><td>{dt(b.last_activity)}</td><td>{dt(b.created_at).slice(0, 11)}</td>
        <td className="space-x-2 text-right"><button className="btn btn-ghost !py-1" onClick={() => { setErr(''); setEdit(b); }}>Edit</button><button className={'btn !py-1 ' + (b.status === 'ACTIVE' ? 'btn-danger' : 'btn-ghost')} onClick={() => toggle(b)}>{b.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</button></td></tr>)}
    </Table>
    {edit && <Modal title={edit.id ? 'Edit booth' : 'Add booth'} onClose={() => setEdit(null)}><form onSubmit={save} className="space-y-3"><Alert>{err}</Alert>
      <Field label="Booth number"><input name="number" required defaultValue={edit.number} className="input" placeholder="B-01" /></Field>
      <Field label="Booth name"><input name="name" required defaultValue={edit.name} className="input" /></Field>
      <Field label="Location"><input name="location" defaultValue={edit.location} className="input" /></Field>
      <button className="btn btn-primary w-full">Save booth</button></form></Modal>}
  </Card>;
}

export function EmployeesPanel({ base }: { base: string }) {
  const { data, error, reload } = useData(() => api(`${base}/employees`), [base]); const booths = useData(() => api(`${base}/booths`), [base]);
  const [m, setM] = useState<any>(null); const [err, setErr] = useState('');
  const submit = async (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as any; setErr('');
    try {
      if (m.mode === 'create') await api(`${base}/employees`, { method: 'POST', body: f });
      else if (m.mode === 'edit') await api(`${base}/employees/${m.e.id}`, { method: 'PATCH', body: { name: f.name, mobile: f.mobile, boothId: f.boothId } });
      else await api(`${base}/employees/${m.e.id}/reset-password`, { method: 'POST', body: { password: f.password } });
      setM(null); reload();
    } catch (x: any) { setErr(x.message); } };
  const toggle = async (e: any) => { await api(`${base}/employees/${e.id}`, { method: 'PATCH', body: { status: e.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' } }); reload(); };
  const bo = booths.data || [];
  return <Card title="Toll employees" action={<button className="btn btn-primary" onClick={() => { setErr(''); setM({ mode: 'create', e: {} }); }}>Add employee</button>}>
    <Alert>{error}</Alert>
    <Table head={['Name', 'Username', 'Mobile', 'Booth', 'Status', 'Collected', 'Vehicles', '']} empty="No employees yet.">
      {(data || []).map((e: any) => <tr key={e.id}><td>{e.name}</td><td>{e.username}</td><td>{e.mobile}</td><td>{e.booth_number || '—'}</td><td><Badge v={e.status} /></td><td className="num">{money(e.collected)}</td><td className="num">{e.vehicles}</td>
        <td className="space-x-2 text-right"><button className="btn btn-ghost !py-1" onClick={() => { setErr(''); setM({ mode: 'edit', e }); }}>Edit</button><button className="btn btn-ghost !py-1" onClick={() => { setErr(''); setM({ mode: 'pw', e }); }}>Reset password</button><button className={'btn !py-1 ' + (e.status === 'ACTIVE' ? 'btn-danger' : 'btn-ghost')} onClick={() => toggle(e)}>{e.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</button></td></tr>)}
    </Table>
    {m && <Modal title={m.mode === 'create' ? 'Add employee' : m.mode === 'edit' ? 'Edit employee' : `Reset password for ${m.e.name}`} onClose={() => setM(null)}><form onSubmit={submit} className="space-y-3"><Alert>{err}</Alert>
      {m.mode !== 'pw' && <><Field label="Full name"><input name="name" required defaultValue={m.e.name} className="input" /></Field>
        <Field label="Mobile number"><input name="mobile" required pattern="[0-9]{10}" defaultValue={m.e.mobile} className="input" placeholder="10 digits" /></Field>
        <Field label="Assigned booth"><select name="boothId" required defaultValue={m.e.booth_id || ''} className="input"><option value="" disabled>Select booth</option>{bo.map((b: any) => <option key={b.id} value={b.id}>{b.number} · {b.name}</option>)}</select></Field></>}
      {m.mode === 'create' && <><Field label="Email (optional)"><input name="email" type="email" className="input" /></Field><Field label="Username"><input name="username" required minLength={3} className="input" placeholder="At least 3 characters" /></Field></>}
      {m.mode !== 'edit' && <Field label={m.mode === 'pw' ? 'New password' : 'Password'}><input name="password" type="password" required minLength={3} className="input" placeholder="At least 3 characters" autoComplete="new-password" /></Field>}
      <button className="btn btn-primary w-full">Save</button></form></Modal>}
  </Card>;
}

export function TransactionsPanel({ base }: { base: string }) {
  const [range, setRange] = useState(presetRange('Today')); const [f, setF] = useState<any>({}); const [page, setPage] = useState(1);
  const qs = () => new URLSearchParams({ from: range.from, to: range.to, ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) as any }).toString();
  const { data, error } = useData(() => api(`${base}/transactions?${qs()}&page=${page}`), [base, range.from, range.to, JSON.stringify(f), page]);
  const booths = useData(() => api(`${base}/booths`), [base]); const emps = useData(() => api(`${base}/employees`), [base]); const rates = useData(() => api(`${base}/rates`), [base]);
  const set = (k: string, v: string) => { setPage(1); setF({ ...f, [k]: v }); };
  const sel = (k: string, label: string, opts: [string, string][]) => <select aria-label={label} className="input !w-auto" value={f[k] || ''} onChange={e => set(k, e.target.value)}><option value="">{label}</option>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  return <>
    <RangeBar value={range} onChange={r => { setPage(1); setRange(r); }} />
    <div className="mb-4 flex flex-wrap gap-2">
      <input aria-label="Search vehicle number" className="input !w-48" placeholder="Search vehicle no." value={f.search || ''} onChange={e => set('search', e.target.value)} />
      {sel('boothId', 'All booths', (booths.data || []).map((b: any) => [b.id, b.number]))}{sel('employeeId', 'All employees', (emps.data || []).map((e: any) => [e.id, e.name]))}
      {sel('category', 'All categories', (rates.data || []).map((r: any) => [r.category, r.category]))}{sel('method', 'Any method', [['CASH', 'Cash'], ['ONLINE', 'Non-cash']])}{sel('status', 'Any status', [['SUCCESS', 'Successful'], ['FAILED', 'Failed']])}
      <a className="btn btn-ghost" href={`${API}${base}/transactions/export.csv?${qs()}`}>Export CSV</a><button className="btn btn-ghost" onClick={() => window.print()}>Print</button>
    </div>
    <Alert>{error}</Alert>
    {data && <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-5"><Stat label="Turnover" value={money(data.summary.total)} /><Stat label="Cash" value={money(data.summary.cash)} /><Stat label="Non-cash" value={money(data.summary.online)} /><Stat label="Successful" value={data.summary.ok} tone="ok" /><Stat label="Failed" value={data.summary.failed} /></div>}
    <Card>
      <Table head={['Txn', 'Time (IST)', 'Booth', 'Employee', 'Vehicle', 'Category', 'Method', 'Status', 'Amount']} empty="No transactions match these filters.">
        {(data?.rows || []).map((t: any) => <tr key={t.id}><td className="num">#{t.txn_no}</td><td>{dt(t.created_at)}</td><td>{t.booth_number}</td><td>{t.employee_name}</td><td className="font-semibold">{t.vehicle_no}</td><td>{t.category}</td><td>{t.method === 'CASH' ? 'Cash' : 'Non-cash'}</td><td><Badge v={t.status} /></td><td className="num">{t.status === 'SUCCESS' ? money(t.amount) : '—'}</td></tr>)}
      </Table>
      <div className="flex items-center justify-between border-t border-line px-4 py-3 text-sm text-muted"><span>{data?.total ?? 0} transactions</span>
        <span className="flex items-center gap-2"><button className="btn btn-ghost !py-1" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>Page {page} of {pages}<button className="btn btn-ghost !py-1" disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button></span></div>
    </Card></>;
}