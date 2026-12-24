'use client';

import { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, RefreshCw, Search, Save, Users } from 'lucide-react';

const API = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1').replace(/\/$/, '');

const PERMISSIONS = [
  'dashboard.view',
  'booths.view',
  'employees.view',
  'transactions.view',
  'transactions.create',
  'reports.view',
  'shifts.view',
  'shifts.manage',
  'shifts.view.own',
  'shifts.manage.own',
  'attendance.view',
  'attendance.checkin',
  'attendance.checkout',
  'handover.create',
  'handover.approve',
  'reconciliation.view',
  'reconciliation.prepare',
  'alerts.view',
  'offline.sync'
];

export default function EmployeeAccessPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [permissions, setPermissions] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`${API}/merchant/access/users`, {
        credentials: 'include',
        cache: 'no-store'
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Unable to load employees.');
      setRows(Array.isArray(data.rows) ? data.rows : []);
    } catch (e: any) {
      setError(e.message || 'Unable to load employees.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function updateProfile(user: any, profile: string) {
    setSaving(user.id);
    setError('');
    try {
      const response = await fetch(`${API}/merchant/access/users/${user.id}/profile`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Profile update failed.');
      await load();
    } catch (e: any) {
      setError(e.message || 'Profile update failed.');
    } finally {
      setSaving('');
    }
  }

  async function savePermissions() {
    if (!selected) return;
    setSaving(selected.id);
    setError('');
    try {
      const response = await fetch(`${API}/merchant/access/users/${selected.id}/permissions`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ permissions })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Permission update failed.');
      setSelected(null);
      await load();
    } catch (e: any) {
      setError(e.message || 'Permission update failed.');
    } finally {
      setSaving('');
    }
  }

  const visible = rows.filter(user =>
    `${user.name} ${user.username} ${user.mobile}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-amber-400">
            <ShieldCheck size={15} /> Employee Security
          </div>
          <h1 className="mt-2 text-2xl font-semibold text-white">Employee Access Management</h1>
          <p className="mt-1 text-sm text-gray-400">Manage employee profiles and operational permissions.</p>
        </div>
        <button onClick={load} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-white">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-4">
        <div className="flex items-center gap-2 text-sm text-gray-300"><Users size={18} /> {rows.length} employees</div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search employees"
            className="rounded-lg border border-white/10 bg-black/20 py-2 pl-9 pr-3 text-sm text-white" />
        </div>
      </div>

      <section className="overflow-x-auto rounded-xl border border-white/10">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-white/[0.04] text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">Employee</th>
              <th className="p-4">Mobile</th>
              <th className="p-4">Status</th>
              <th className="p-4">Access profile</th>
              <th className="p-4">Permissions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {visible.map(user => (
              <tr key={user.id} className="text-gray-300">
                <td className="p-4">
                  <div className="font-medium text-white">{user.name || user.username}</div>
                  <div className="text-xs text-gray-500">{user.username}</div>
                </td>
                <td className="p-4">{user.mobile || '—'}</td>
                <td className="p-4">{user.status || '—'}</td>
                <td className="p-4">
                  <select value={user.profile || 'TOLLER'} disabled={saving === user.id}
                    onChange={e => updateProfile(user, e.target.value)}
                    className="rounded-lg border border-white/10 bg-[#171717] px-3 py-2 text-white">
                    <option value="TOLLER">Toller</option>
                    <option value="SUPERVISOR">Supervisor</option>
                  </select>
                </td>
                <td className="p-4">
                  <button onClick={() => {
                    setSelected(user);
                    setPermissions(user.permissions || []);
                  }} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-amber-300 hover:bg-white/5">
                    Edit permissions
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !visible.length && <p className="p-8 text-center text-sm text-gray-500">No employees found.</p>}
        {loading && <p className="p-8 text-center text-sm text-gray-500">Loading employees…</p>}
      </section>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151515] p-5">
            <h2 className="text-lg font-semibold text-white">Permissions: {selected.name || selected.username}</h2>
            <p className="mb-4 mt-1 text-xs text-gray-500">Only supported employee permissions can be assigned.</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {PERMISSIONS.map(permission => (
                <label key={permission} className="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" checked={permissions.includes(permission)}
                    onChange={e => setPermissions(old => e.target.checked
                      ? [...old, permission]
                      : old.filter(item => item !== permission))} />
                  {permission}
                </label>
              ))}
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setSelected(null)} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-white">Cancel</button>
              <button onClick={savePermissions} disabled={saving === selected.id}
                className="flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black disabled:opacity-50">
                <Save size={15} /> Save permissions
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
