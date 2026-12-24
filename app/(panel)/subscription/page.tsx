'use client';
import { api } from '@/lib/api';
import { Alert, Badge, Card, Countdown, PageHead, Stat, dt, money, useData } from '@/components/ui';
export default function Subscription() {
  const { data: s, error } = useData(() => api('/merchant/subscription'));
  return <><PageHead title="Subscription" sub="This page is view-only. To renew or extend, contact the platform administrator." /><Alert>{error}</Alert>
    {s && <><Card className="mb-5 p-6"><div className="mb-3 flex items-center gap-3"><span className="text-sm text-muted">Time remaining</span><Badge v={s.status} /></div>
      {s.expires_at ? <Countdown big expiresAt={s.expires_at} serverTime={s.server_time} /> : <p className="text-muted">No subscription has been assigned yet.</p>}
      {(s.status === 'EXPIRED' || s.status === 'SUSPENDED') && <p className="mt-4 text-sm text-bad">Booths cannot collect tolls right now. Your reports and history remain available.</p>}</Card>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Plan" value={s.plan || '—'} /><Stat label="Plan price" value={s.price ? money(s.price) : '—'} /><Stat label="Activated" value={s.starts_at ? dt(s.starts_at).slice(0, 11) : '—'} /><Stat label="Expires" value={s.expires_at ? dt(s.expires_at).slice(0, 11) : '—'} /></div></>}</>;
}
