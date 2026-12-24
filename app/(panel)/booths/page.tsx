'use client';
import { BoothsPanel } from '@/components/tenant'; import { PageHead } from '@/components/ui';
export default function P() { return <><PageHead title="Toll booths" sub="Deactivating a booth stops new collections there. History is never deleted." /><BoothsPanel base="/merchant" /></>; }
