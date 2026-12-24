'use client';
import { TransactionsPanel } from '@/components/tenant'; import { PageHead } from '@/components/ui';
export default function P() { return <><PageHead title="Reports" sub="Filter by date, booth, employee, category, method and status. Totals update with the filters." /><TransactionsPanel base="/merchant" /></>; }
