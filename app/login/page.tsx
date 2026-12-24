'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Alert } from '@/components/ui';

export default function Login() {
  const router = useRouter(); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setBusy(true); setErr(''); const f = Object.fromEntries(new FormData(e.currentTarget)) as any;
    try { await api('/auth/login', { method: 'POST', body: { ...f, app: 'merchant' } }); router.replace('/'); } catch (x: any) { setErr(x.message); setBusy(false); }
  };
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-panel p-12 lg:flex">
        <div className="text-lg font-bold">Toll Desk</div>
        <div><div className="lane mb-8 w-40" /><h2 className="max-w-md text-4xl font-bold leading-tight">Your booths, your staff, your collections.</h2><p className="mt-4 max-w-sm text-muted">Track every vehicle and every rupee collected across your toll booths.</p></div>
        <div className="text-xs text-muted">Times are shown in IST. Subscription checks use server time.</div>
      </div>
      <div className="grid place-items-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm space-y-4">
          <div><h1 className="text-2xl font-bold">Sign in</h1><p className="mt-1 text-sm text-muted">Use the username your platform administrator gave you.</p></div>
          <Alert>{err}</Alert>
          <label className="block"><span className="mb-1 block text-xs font-medium text-muted">Username</span><input name="username" required autoFocus autoComplete="username" className="input" /></label>
          <label className="block"><span className="mb-1 block text-xs font-medium text-muted">Password</span><input name="password" type="password" required autoComplete="current-password" className="input" /></label>
          <button disabled={busy} className="btn btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
        </form>
      </div>
    </div>
  );
}
