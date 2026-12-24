'use client';

import {LayoutDashboard, Landmark, Users, Receipt, IndianRupee,
  CalendarClock, Activity, Clock, ClipboardCheck, HandCoins,
  Scale, RotateCcw, BellRing, Bell, FileBarChart, ShieldCheck } from 'lucide-react';
import { Appearance } from '@/components/Premium';
import { Shell } from '@/components/ui';

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Shell appKey="merchant" brand="Toll Desk" roles={['MERCHANT']} nav={[
        { href: '/', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/monitoring', label: 'Live Monitoring', icon: Activity },
        { href: '/booths', label: 'Toll booths', icon: Landmark },
        { href: '/employees', label: 'Employees', icon: Users },
        { href: '/employee-access', label: 'Employee Access', icon: ShieldCheck },
        { href: '/shifts', label: 'Shift Management', icon: Clock },
        { href: '/attendance', label: 'Attendance', icon: ClipboardCheck },
        { href: '/cash-handovers', label: 'Cash Handover', icon: HandCoins },
        { href: '/reconciliation', label: 'Reconciliation', icon: Scale },
        { href: '/refunds', label: 'Refunds', icon: RotateCcw },
        { href: '/transactions', label: 'Transactions', icon: Receipt },
        { href: '/advanced-reports', label: 'Advanced Reports', icon: FileBarChart },
        { href: '/alerts', label: 'Alerts', icon: BellRing },
        { href: '/notifications', label: 'Notifications', icon: Bell },
        { href: '/rates', label: 'Toll rates', icon: IndianRupee },
        { href: '/slip', label: 'Types & slip', icon: LayoutDashboard },
        { href: '/subscription', label: 'Subscription', icon: CalendarClock },
      ]}>
        {children}
      </Shell>
      <Appearance />
    </>
  );
}
