'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  Activity, RefreshCw, Search, CheckCircle2, AlertTriangle,
  Wifi, WifiOff, Printer, Clock, IndianRupee, Users,
  Monitor, Download, XCircle, Eye
} from 'lucide-react';

type ModuleKey =
  | 'monitoring'
  | 'shifts'
  | 'attendance'
  | 'handovers'
  | 'reconciliation'
  | 'refunds'
  | 'alerts'
  | 'notifications'
  | 'reports';

const configs: Record<ModuleKey, {
  title: string;
  description: string;
  endpoint: string;
  live?: boolean;
}> = {
  monitoring: {
    title: 'Live Toll Monitoring',
    description: 'Real-time booth, employee, printer and offline sync monitoring.',
    endpoint: '/merchant/monitoring/live',
    live: true,
  },
  shifts: {
    title: 'Shift Management',
    description: 'Employee shifts, opening cash, closing cash and shift differences.',
    endpoint: '/merchant/shifts',
  },
  attendance: {
    title: 'Employee Attendance',
    description: 'Employee check-in, check-out and attendance history.',
    endpoint: '/merchant/attendance',
  },
  handovers: {
    title: 'Cash Handover',
    description: 'Track employee-to-supervisor cash handovers and approvals.',
    endpoint: '/merchant/cash-handovers',
  },
  reconciliation: {
    title: 'Cash Reconciliation',
    description: 'Review expected cash, actual cash and settlement differences.',
    endpoint: '/merchant/reconciliations',
  },
  refunds: {
    title: 'Refund Management',
    description: 'Review refund requests and their approval status.',
    endpoint: '/merchant/refunds',
  },
  alerts: {
    title: 'Alerts Centre',
    description: 'Booth, printer, employee, cash and offline synchronization alerts.',
    endpoint: '/merchant/alerts',
  },
  notifications: {
    title: 'Notifications',
    description: 'Merchant account notifications and operational updates.',
    endpoint: '/merchant/notifications',
  },
  reports: {
    title: 'Advanced Reports',
    description: 'Transaction reports and collection summaries with date filters.',
    endpoint: '/merchant/reports/transactions',
  },
};

function money(value: any) {
  return '₹' + Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function date(value: any) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString('en-IN');
}

function pretty(value: any): string {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (typeof value === 'number') return value.toLocaleString('en-IN');
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function statusClass(value: any) {
  const s = String(value || '').toUpperCase();
  if (['SUCCESS', 'ACTIVE', 'OPEN', 'APPROVED', 'ACCEPTED', 'ONLINE', 'COMPLETED'].includes(s)) {
    return 'text-emerald-400 bg-emerald-400/10';
  }
  if (['FAILED', 'REJECTED', 'CLOSED', 'EXPIRED', 'OFFLINE', 'CRITICAL'].includes(s)) {
    return 'text-red-400 bg-red-400/10';
  }
  return 'text-amber-400 bg-amber-400/10';
}

function recordsFrom(data: any): any[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.rows)) return data.rows;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function Stat({ label, value, icon: Icon }: any) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.035] p-4">
      <div className="flex items-center justify-between gap-2 text-sm text-gray-400">
        {label}
        <Icon size={17} />
      </div>
      <div className="mt-2 text-2xl font-semibold text-white">{pretty(value)}</div>
    </div>
  );
}

function Table({ rows }: { rows: any[] }) {
  if (!rows.length) {
    return <div className="p-8 text-center text-sm text-gray-400">No records found.</div>;
  }

  const preferred = [
    'name', 'number', 'employee_id', 'booth_id', 'shift_code',
    'status', 'type', 'severity', 'amount', 'expected_cash',
    'actual_cash', 'difference', 'method', 'vehicle_no',
    'title', 'message', 'event', 'event_at', 'started_at',
    'ended_at', 'createdAt', 'created_at', 'last_seen',
  ];

  const keys = Array.from(new Set(rows.flatMap(row => Object.keys(row))))
    .filter(k => !['_id', '__v', 'before', 'after', 'metadata', 'data'].includes(k))
    .sort((a, b) => {
      const ai = preferred.indexOf(a);
      const bi = preferred.indexOf(b);
      return (ai < 0 ? 999 : ai) - (bi < 0 ? 999 : bi);
    })
    .slice(0, 9);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 text-xs uppercase tracking-wide text-gray-500">
            {keys.map(key => <th key={key} className="px-4 py-3 font-medium">{key.replaceAll('_', ' ')}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={String(row._id || row.id || index)} className="border-b border-white/5 hover:bg-white/[0.025]">
              {keys.map(key => {
                const value = row[key];
                const isStatus = key.toLowerCase().includes('status') ||
                  key === 'severity' || key === 'type';
                const display = value && typeof value === 'object'
                  ? pretty(value)
                  : key.toLowerCase().includes('at') || key.includes('date')
                    ? date(value)
                    : pretty(value);

                return (
                  <td key={key} className="max-w-[320px] px-4 py-3 text-gray-300">
                    {isStatus
                      ? <span className={`inline-flex rounded-full px-2 py-1 text-xs ${statusClass(value)}`}>{display}</span>
                      : <span className="break-words">{display}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function EnterprisePage({ module }: { module: ModuleKey }) {
  const config = configs[module];
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      let endpoint = config.endpoint;
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      if (from) params.set('from', from);
      if (to) params.set('to', to);
      if (params.toString()) endpoint += '?' + params.toString();

      const result = await api(endpoint);
      setData(result);
    } catch (e: any) {
      setError(e?.message || 'Unable to load information.');
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, status, from, to]);

  useEffect(() => {
    void load();
    if (!config.live) return;
    const timer = window.setInterval(() => void load(), 15000);
    return () => window.clearInterval(timer);
  }, [load, config.live]);

  async function action(path: string, body: any = {}, method = 'PATCH') {
    setBusy(path);
    setError('');
    try {
      await api(path, { method, body });
      await load();
    } catch (e: any) {
      setError(e?.message || 'Action failed.');
    } finally {
      setBusy('');
    }
  }

  const rows = recordsFrom(data);
  const filtered = rows.filter(row =>
    !search || JSON.stringify(row).toLowerCase().includes(search.toLowerCase())
  );

  const monitoring = data?.summary;
  const summary = data?.summary || data?.today || {};

  function exportCsv() {
    const exportRows = filtered;
    if (!exportRows.length) return;
    const keys = Array.from(new Set(exportRows.flatMap(r => Object.keys(r))))
      .filter(k => !['_id', '__v'].includes(k));
    const quote = (v: any) => `"${String(v ?? '').replaceAll('"', '""')}"`;
    const csv = [
      keys.map(quote).join(','),
      ...exportRows.map(row => keys.map(key =>
        quote(typeof row[key] === 'object' ? JSON.stringify(row[key]) : row[key])
      ).join(',')),
    ].join('\n');

    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${module}-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">{config.title}</h1>
          <p className="mt-1 text-sm text-gray-400">{config.description}</p>
        </div>
        <button onClick={() => void load()} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-gray-200 hover:bg-white/5">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {module === 'monitoring' && (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Total booths" value={monitoring?.totalBooths} icon={Monitor} />
            <Stat label="Online tollers" value={monitoring?.onlineTollers} icon={Wifi} />
            <Stat label="Offline tollers" value={monitoring?.offlineTollers} icon={WifiOff} />
            <Stat label="Active shifts" value={monitoring?.activeShifts} icon={Clock} />
            <Stat label="Pending sync" value={monitoring?.pendingSync} icon={Activity} />
            <Stat label="Open alerts" value={monitoring?.unresolvedAlerts} icon={AlertTriangle} />
            <Stat label="Today's collection" value={money(monitoring?.todayCollection)} icon={IndianRupee} />
            <Stat label="Today's transactions" value={monitoring?.todayTransactions} icon={Users} />
          </div>

          <section className="rounded-xl border border-white/10 bg-white/[0.025]">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <h2 className="font-semibold text-white">Booth live status</h2>
              <span className="text-xs text-gray-500">Auto refresh: 15 seconds</span>
            </div>
            <div className="grid gap-3 p-4 lg:grid-cols-2">
              {(data?.booths || []).map((booth: any) => (
                <div key={booth.id} className="rounded-xl border border-white/10 bg-black/10 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-white">{booth.name || `Booth ${booth.number}`}</div>
                      <div className="text-xs text-gray-500">{booth.location || booth.number || booth.id}</div>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs ${statusClass(booth.status)}`}>{booth.status}</span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div><span className="text-gray-500">Online tollers</span><div className="mt-1 text-white">{booth.onlineTollers}</div></div>
                    <div><span className="text-gray-500">Offline tollers</span><div className="mt-1 text-white">{booth.offlineTollers}</div></div>
                    <div><span className="text-gray-500">Today's collection</span><div className="mt-1 text-white">{money(booth.today?.collection)}</div></div>
                    <div><span className="text-gray-500">Transactions</span><div className="mt-1 text-white">{booth.today?.transactions || 0}</div></div>
                    <div><span className="text-gray-500">Pending sync</span><div className="mt-1 text-white">{booth.pendingSync}</div></div>
                    <div><span className="text-gray-500">Last transaction</span><div className="mt-1 text-xs text-white">{date(booth.today?.lastTransaction)}</div></div>
                  </div>
                  <div className="mt-3 space-y-2 border-t border-white/10 pt-3">
                    {(booth.tollers || []).map((t: any) => (
                      <div key={t.employeeId} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="text-gray-200">{t.name}</div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={t.online ? 'text-emerald-400' : 'text-red-400'}>
                            {t.online ? 'Online' : 'Offline'}
                          </span>
                          <span className={t.printerConnected ? 'text-emerald-400' : 'text-amber-400'}>
                            <Printer size={13} className="inline" /> {t.printerConnected ? 'Printer OK' : 'Printer disconnected'}
                          </span>
                          <span className="text-gray-500">Sync: {t.pendingSync}</span>
                        </div>
                      </div>
                    ))}
                    {!booth.tollers?.length && <p className="text-xs text-gray-500">No employees assigned to this booth.</p>}
                  </div>
                </div>
              ))}
              {!data?.booths?.length && !loading && <p className="text-sm text-gray-500">No booth data available.</p>}
            </div>
          </section>

          <section className="rounded-xl border border-white/10 bg-white/[0.025]">
            <div className="border-b border-white/10 p-4 font-semibold text-white">Toller activity</div>
            <Table rows={data?.tollers || []} />
          </section>
        </>
      )}

      {module !== 'monitoring' && (
        <>
          {module === 'reports' && (
            <div className="flex flex-wrap items-end gap-3 rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <label className="text-xs text-gray-400">From
                <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="mt-1 block rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white" />
              </label>
              <label className="text-xs text-gray-400">To
                <input type="date" value={to} onChange={e => setTo(e.target.value)} className="mt-1 block rounded-lg border border-white/10 bg-black/20 px-3 py-2 text-sm text-white" />
              </label>
              <button onClick={() => void load()} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-black">Apply dates</button>
              <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-white"><Download size={15} /> Export CSV</button>
            </div>
          )}

          {module !== 'reports' && (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label="Total records" value={rows.length} icon={Activity} />
              <Stat label="Pending" value={rows.filter(r => String(r.status).toUpperCase() === 'PENDING').length} icon={Clock} />
              <Stat label="Approved / completed" value={rows.filter(r => ['APPROVED', 'COMPLETED', 'ACCEPTED'].includes(String(r.status).toUpperCase())).length} icon={CheckCircle2} />
              <Stat label="Rejected" value={rows.filter(r => String(r.status).toUpperCase() === 'REJECTED').length} icon={XCircle} />
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search records..." className="w-full rounded-lg border border-white/10 bg-white/[0.035] py-2 pl-9 pr-3 text-sm text-white outline-none placeholder:text-gray-500" />
            </div>
            <select value={status} onChange={e => setStatus(e.target.value)} className="rounded-lg border border-white/10 bg-[#15191d] px-3 py-2 text-sm text-white">
              <option value="">All statuses</option>
              {['PENDING', 'APPROVED', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'OPEN', 'CLOSED', 'SUCCESS', 'FAILED'].map(x => <option key={x}>{x}</option>)}
            </select>
            <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-white"><Download size={15} /> Export CSV</button>
          </div>

          <section className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <h2 className="font-semibold text-white">Records</h2>
              <span className="text-xs text-gray-500">{filtered.length} entries</span>
            </div>
            {loading
              ? <div className="p-8 text-center text-sm text-gray-400">Loading records...</div>
              : <Table rows={filtered} />}
          </section>

          {(module === 'handovers' || module === 'reconciliation' || module === 'refunds') && (
            <section className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <h2 className="mb-3 font-semibold text-white">
                {module === 'handovers' ? 'Cash handover approvals' : module === 'reconciliation' ? 'Reconciliation decisions' : 'Refund decisions'}
              </h2>

              <div className="space-y-2">
                {filtered.filter((r: any) => String(r.status || '').toUpperCase() === 'PENDING').map((r: any) => {
                  const id = String(r._id || r.id || '');
                  const endpoint = module === 'handovers'
                    ? `/merchant/cash-handovers/${id}/review`
                    : module === 'reconciliation'
                      ? `/merchant/reconciliations/${id}/review`
                      : `/merchant/refunds/${id}/review`;

                  const decide = (decision: 'ACCEPTED' | 'APPROVED' | 'REJECTED') => {
                    const reviewNote = 'Reviewed from merchant panel';
                    const payload = module === 'handovers'
                      ? { decision, notes: reviewNote }
                      : { decision, note: reviewNote };

                    void action(endpoint, payload, 'POST');
                  };

                  return (
                    <div key={id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 p-3">
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-white">
                          {module === 'handovers'
                            ? `Cash handover · ${money(r.amount)}`
                            : module === 'reconciliation'
                              ? `Cash difference · ${money(r.difference)}`
                              : `Refund · ${money(r.amount)}`}
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {r.reason || r.notes || r.review_note || `Reference: ${id}`}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          disabled={busy === endpoint}
                          onClick={() => decide(module === 'handovers' ? 'ACCEPTED' : 'APPROVED')}
                          className="rounded-lg bg-emerald-500/15 px-3 py-2 text-xs font-medium text-emerald-300 disabled:opacity-50"
                        >
                          {busy === endpoint ? 'Saving…' : module === 'handovers' ? 'Accept' : 'Approve'}
                        </button>

                        <button
                          disabled={busy === endpoint}
                          onClick={() => decide('REJECTED')}
                          className="rounded-lg bg-red-500/15 px-3 py-2 text-xs font-medium text-red-300 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })}

                {!filtered.some((r: any) => String(r.status || '').toUpperCase() === 'PENDING') && (
                  <p className="py-4 text-center text-sm text-gray-500">No pending approvals.</p>
                )}
              </div>
            </section>
          )}

          {module === 'alerts' && (
            <section className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <h2 className="mb-3 font-semibold text-white">Alert actions</h2>
              <div className="space-y-2">
                {filtered.filter(r => !r.is_resolved).map((r: any) => (
                  <div key={r._id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 p-3">
                    <div className="min-w-0">
                      <div className="text-sm text-white">{r.title}</div>
                      <div className="text-xs text-gray-500">{r.message}</div>
                    </div>
                    <button disabled={busy === String(r._id)} onClick={() => void action(`/merchant/alerts/${r._id}`, { resolved: true })} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white disabled:opacity-50">
                      Resolve
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {module === 'notifications' && (
            <section className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <h2 className="mb-3 font-semibold text-white">Notification actions</h2>
              <div className="space-y-2">
                {filtered.filter(r => !r.read_at).map((r: any) => (
                  <div key={r._id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 p-3">
                    <div><div className="text-sm text-white">{r.title}</div><div className="text-xs text-gray-500">{r.message}</div></div>
                    <button onClick={() => void action(`/merchant/notifications/${r._id}/read`, {})} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-white">Mark read</button>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
