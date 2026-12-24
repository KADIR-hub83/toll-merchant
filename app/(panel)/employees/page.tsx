'use client';
import { EmployeesPanel } from '@/components/tenant'; import { PageHead } from '@/components/ui';
export default function P() { return <><PageHead title="Employees" sub="Each employee can only collect at the booth they are assigned to." /><EmployeesPanel base="/merchant" /></>; }
