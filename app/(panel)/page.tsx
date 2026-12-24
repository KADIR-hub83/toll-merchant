'use client';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Boxes } from '@/components/Premium';
import { BarChart, Card, PageHead, useData } from '@/components/ui';
export default function Home() {
  const sub = useData(() => api('/merchant/subscription'));
  const s = sub.data?.status;
  const { data: d, error } = useData(() => api('/merchant/dashboard'));
  return <>
    <PageHead title="Dashboard" />
    {(s === 'EXPIRED' || s === 'SUSPENDED' || s === 'NONE') && <div role="alert" className="mb-5 rounded-lg border border-bad/40 bg-bad/10 px-4 py-3 text-sm text-bad"><b>Subscription {s === 'NONE' ? 'not active' : s.toLowerCase()}.</b> All booths have stopped collecting. Your past data is safe. <Link href="/subscription" className="underline">See details</Link> and contact the platform administrator.</div>}
    {s === 'EXPIRING_SOON' && <div className="mb-5 rounded-lg border border-warn/40 bg-warn/10 px-4 py-3 text-sm text-warn">Your subscription expires soon. <Link href="/subscription" className="underline">See time remaining</Link></div>}
    {error && <p className="text-bad">{String(error)}</p>}
    {d && <>
      <Boxes items={[
        ['Today', d.today, '/transactions', 'ok', true], ['Yesterday', d.yesterday, '/transactions', 'accent', true], ['Lifetime', d.lifetime, '/transactions', 'ok', true], ['Vehicles lifetime', d.vehiclesLifetime, '/transactions'],
        ['Toll booths', (d.booths?.active || 0) + (d.booths?.inactive || 0), '/booths'], ['Employees', d.employees, '/employees'], ['Vehicle types & slip', d.byCategory?.length, '/slip', 'warn'], ['Failed', d.totals?.failed, '/transactions', 'bad'],
      ]} />
      <div className="rise"><Card title="Toll turnover by day"><BarChart data={d.daily || []} /></Card></div>
    </>}
  </>;
}