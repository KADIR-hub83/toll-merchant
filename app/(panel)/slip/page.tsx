// 'use client';

// import { useEffect, useState } from 'react';
// import { api } from '@/lib/api';
// import { Alert, Card, PageHead } from '@/components/ui';

// const EMPTY_SLIP = {
//   booth_id: '',
//   authority_name: 'National Highway Authority of India',
//   contractor: '',
//   plaza: '',
//   section: '',
//   address: '',
//   gst: '',
//   footer: 'WISH YOU SAFE & HAPPY JOURNEY',
// };

// const DEF = { h1: 'National Highway Authority of india', h2: 'M/S SURENDRA KUMAR SHUKLA', plaza: 'Mudiyapara Toll plaza', section: 'NH-30,Mudiyapara Toll', operator: '4/ tc4', ovTitle: 'Only for overlodaded vehicle', stdWt: '3500 KG', actWt: '0 KG.', ovFee: 'Rs.0.00', total: 'Rs.0.00', n1: 'All Toll payments via Fastags only w.e.f. 15th December 2019', n2: '"DOUBLE FEE TO BE CHARGED FROM NON-FASTAG USERS, IF THEY PASS FROM FASTAG LANE"', n3: 'WISH YOU SAFE & HAPPY JOURNEY' };
// function slipDoc(t: any, data: any, width: number, note: string) {
//   const v = { ...DEF, ...data };
//   const e = (x: any) => String(x ?? '').replace(/[&<>]/g, (c: string) => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;' } as any)[c]));
//   const when = new Date(t.created_at || Date.now()).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }).replace(',', '');
//   const fee = Number(t.amount || 0).toFixed(2);
//   const row = (k: string, x: any, c = '') => `<div class="r ${c}"><span>${e(k)}</span><span>: ${e(x)}</span></div>`;
//   return `<!doctype html><meta charset="utf-8"><style>@page{margin:0}body{margin:0 auto;padding:8mm 0 3mm;width:${width === 58 ? 48 : 72}mm;color:#000;background:#fff;font:10.5px/13.6px Arial,Helvetica,sans-serif}.c{text-align:center}.h{font-weight:700;font-size:11.5px}.r{display:flex}.r span:first-child{width:23.5mm;flex:none}.w span:first-child{width:31.5mm}.b{font-weight:600;font-size:11.5px}hr{border:0;border-top:1px dashed #000;margin:5px 0}</style>
//   <div class="c h">${e(v.h1)}<br>${e(v.h2)}</div><br>${note ? `<div class="c h">${note}</div>` : ''}
//   ${row('Toll Plaza Name', v.plaza)}${row('Section', v.section)}${row('Ticket No', t.ticket_no || t.txn_no)}${row('Booth & Operator', v.operator)}${row('Date & Time', when)}${row('Valid Till', when)}${row('Vehicle No', t.vehicle_no)}${row('Type of Vehicle', t.category)}${row('Type of Journey', t.journey || 'Single Journey')}${row('Payment Method', t.method === 'CASH' ? 'Paid By CASH' : 'Paid By UPI')}${row('Fee', 'Rs.' + fee, 'b')}${row('Fine for Non-FASTag', 'Rs. -' + fee)}
//   <hr><div class="c h">${e(v.ovTitle)}</div>${row('Standard wt.of vehicle', v.stdWt, 'w')}${row('Actual wt. of vehicle', v.actWt, 'w')}${row('Overloaded vehicle Fees', v.ovFee, 'w')}${row('Total Fees', v.total, 'w b')}
//   <hr><div class="c">${e(v.n1)}<br>${e(v.n2)}<br>${e(v.n3)}</div>`;
// }
// const LABELS: any = { h1: 'Heading line 1', h2: 'Heading line 2', plaza: 'Toll plaza name', section: 'Section', operator: 'Booth & operator', ovTitle: 'Overload heading', stdWt: 'Standard weight', actWt: 'Actual weight', ovFee: 'Overload fee', total: 'Total fees', n1: 'Note 1', n2: 'Note 2', n3: 'Last line' };

// export default function Slip() {
//   const [d, setD] = useState<any>(null);
//   const [msg, setMsg] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [t, setT] = useState<any>({ category: '', amount: '' });
//   const [s, setS] = useState<any>(EMPTY_SLIP);

//   const load = async () => {
//     try {
//       setLoading(true);
//       const data = await api('/merchant/setup');
//       setD(data);
//       setMsg('');
//       if (s.booth_id) {
//         const saved = data.slips?.find((x: any) => x.booth_id === s.booth_id);
//         setS(saved ? { ...EMPTY_SLIP, ...saved } : { ...EMPTY_SLIP, booth_id: s.booth_id });
//       }
//     } catch (e: any) {
//       setMsg(e.message || 'Unable to load slip settings');
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     load();
//   }, []);

//   const send = async (path: string, method: string, body?: any) => {
//     try {
//       setLoading(true);
//       await api('/merchant' + path, { method, body });
//       setMsg('Saved successfully.');
//       await load();
//     } catch (e: any) {
//       setMsg(e.message || 'Save failed');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const pick = (f?: File) => {
//     if (!f) return;
//     if (f.size > 500000) {
//       setMsg('Image must be under 500 KB');
//       return;
//     }
//     const r = new FileReader();
//     r.onload = () => setT((x: any) => ({ ...x, scanner_image: r.result }));
//     r.readAsDataURL(f);
//   };

//   const field = (key: string, label: string, max = 160) => (
//     <label className="block space-y-1">
//       <span className="text-sm font-medium">{label}</span>
//       <input
//         className="input w-full"
//         maxLength={max}
//         placeholder={label}
//         value={s[key] || ''}
//         onChange={e => setS((old: any) => ({ ...old, [key]: e.target.value }))}
//       />
//     </label>
//   );

//   const selectBooth = (id: string) => {
//     const saved = d?.slips?.find((x: any) => x.booth_id === id);
//     setS(saved ? { ...EMPTY_SLIP, ...saved } : { ...EMPTY_SLIP, booth_id: id });
//   };

//   return (
//     <>
//       <PageHead title="Vehicle types & booth slip" sub="Manage vehicle charges and the receipt printed by each booth." />
//       <Alert>{msg}</Alert>

//       {d && (
//         <div className="mx-auto max-w-3xl space-y-4">
//           <Card>
//             <div className="space-y-3 p-4">
//               <h2 className="text-lg font-semibold">Vehicle types and toll charges</h2>
//               <input
//                 className="input w-full"
//                 placeholder="Vehicle type (Car, LCV, Bus, Truck...)"
//                 value={t.category}
//                 onChange={e => setT({ ...t, category: e.target.value })}
//               />
//               <input
//                 className="input w-full"
//                 type="number"
//                 min="0"
//                 step="0.01"
//                 placeholder="Toll amount"
//                 value={t.amount}
//                 onChange={e => setT({ ...t, amount: e.target.value })}
//               />
//               <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => pick(e.target.files?.[0])} />
//               {t.scanner_image && <img src={t.scanner_image} alt="Vehicle scanner" width={90} />}
//               <button
//                 className="btn"
//                 disabled={loading || !t.category.trim() || t.amount === ''}
//                 onClick={() => send('/types', 'PUT', {
//                   category: t.category.trim(),
//                   amount: t.amount,
//                   scanner_image: t.scanner_image || undefined,
//                 })}
//               >
//                 Save vehicle type
//               </button>

//               <div className="space-y-2">
//                 {(d.types || []).map((x: any) => (
//                   <div key={x.category} className="flex flex-wrap items-center justify-between gap-2 border-t py-2">
//                     <div className="flex items-center gap-2">
//                       {x.scanner_image && <img src={x.scanner_image} alt="" width={38} />}
//                       <span>{x.category} · ₹{x.amount}</span>
//                     </div>
//                     <div className="flex gap-2">
//                       <button className="btn btn-ghost" onClick={() => setT({ category: x.category, amount: x.amount, scanner_image: x.scanner_image })}>Edit</button>
//                       <button className="btn btn-ghost" onClick={() => confirm(`Delete ${x.category}?`) && send(`/types/${encodeURIComponent(x.category)}`, 'DELETE')}>Delete</button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </Card>

//           <Card>
//             <div className="space-y-3 p-4">
//               <h2 className="text-lg font-semibold">Booth-wise receipt settings</h2>
//               <label className="block space-y-1">
//                 <span className="text-sm font-medium">Select booth</span>
//                 <select className="input w-full" value={s.booth_id} onChange={e => selectBooth(e.target.value)}>
//                   <option value="">Select booth</option>
//                   {(d.booths || []).map((b: any) => (
//                     <option key={b._id} value={b._id}>{b.number} · {b.name}</option>
//                   ))}
//                 </select>
//               </label>

//               {s.booth_id && (
//                 <>
//                   {Object.entries(DEF).map(([k, def]) => (
//                     <label key={k} className="block"><span className="text-xs text-muted">{LABELS[k]}</span>
//                       <input className="input w-full" maxLength={200} value={s.data?.[k] ?? def} onChange={e => setS((old: any) => ({ ...old, data: { ...old.data, [k]: e.target.value } }))} />
//                     </label>
//                   ))}
//                   <button className="btn btn-primary" disabled={loading} onClick={() => send('/slip', 'PUT', { booth_id: s.booth_id, data: { ...DEF, ...s.data } })}>Save this booth slip</button>
//                   <iframe title="Slip preview" className="mx-auto block w-[80mm] rounded bg-white" style={{ height: '125mm' }} srcDoc={slipDoc({ ticket_no: '425860', vehicle_no: 'UP70FJ8029', category: t.category || 'CAR', amount: t.amount || 50 }, s.data, 80, '')} />
//                 </>
//               )}
//             </div>
//           </Card>
//         </div>
//       )}

//       {!d && loading && <p className="p-4 text-sm">Loading slip settings...</p>}
//     </>
//   );
// }











'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Alert, Card, PageHead } from '@/components/ui';

const EMPTY_SLIP = {
  booth_id: '',
  authority_name: 'National Highway Authority of India',
  contractor: '',
  plaza: '',
  section: '',
  address: '',
  gst: '',
  footer: 'WISH YOU SAFE & HAPPY JOURNEY',
};

const DEF = { h1: 'National Highway Authority of india', h2: 'M/S SURENDRA KUMAR SHUKLA', plaza: 'Mudiyapara Toll plaza', section: 'NH-30,Mudiyapara Toll', operator: '4/ tc4', ovTitle: 'Only for overlodaded vehicle', stdWt: '3500 KG', actWt: '0 KG.', ovFee: 'Rs.0.00', total: 'Rs.0.00', n1: 'All Toll payments via Fastags only w.e.f. 15th December 2019', n2: '"DOUBLE FEE TO BE CHARGED FROM NON-FASTAG USERS, IF THEY PASS FROM FASTAG LANE"', n3: 'WISH YOU SAFE & HAPPY JOURNEY' };
function slipDoc(t: any, data: any, width: number, note: string) {
  const v = { ...DEF, ...data };
  const e = (x: any) => String(x ?? '').replace(/[&<>]/g, (c: string) => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;' } as any)[c]));
  const when = new Date(t.created_at || Date.now()).toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }).replace(',', '');
  const fee = Number(t.fee ?? t.amount ?? 0).toFixed(2), fine = Number(t.fine || 0).toFixed(2), total = Number(t.amount || 0).toFixed(2);
  const row = (k: string, x: any, c = '') => `<div class="r ${c}"><span>${e(k)}</span><span>: ${e(x)}</span></div>`;
  return `<!doctype html><meta charset="utf-8"><style>@page{margin:0}body{margin:0 auto;padding:8mm 0 3mm;width:${width === 58 ? 48 : 72}mm;color:#000;background:#fff;font:10.5px/13.6px Arial,Helvetica,sans-serif}.c{text-align:center}.h{font-weight:700;font-size:11.5px}.r{display:flex}.r span:first-child{width:23.5mm;flex:none}.w span:first-child{width:31.5mm}.b{font-weight:600;font-size:11.5px}hr{border:0;border-top:1px dashed #000;margin:5px 0}</style>
  <div class="c h">${e(v.h1)}<br>${e(v.h2)}</div><br>${note ? `<div class="c h">${note}</div>` : ''}
  ${row('Toll Plaza Name', v.plaza)}${row('Section', v.section)}${row('Ticket No', t.ticket_no || t.txn_no)}${row('Booth & Operator', v.operator)}${row('Date & Time', when)}${row('Valid Till', when)}${row('Vehicle No', t.vehicle_no)}${row('Type of Vehicle', t.category)}${row('Type of Journey', t.journey || 'Single Journey')}${row('Payment Method', t.method === 'CASH' ? 'Paid By CASH' : 'Paid By UPI')}${row('Fee', 'Rs.' + fee, 'b')}${row('Fine for Non-FASTag', 'Rs. ' + fine)}${row('Toll Ref. No.', t.ref_no || '')}
  <hr><div class="c h">${e(v.ovTitle)}</div>${row('Standard wt.of vehicle', v.stdWt, 'w')}${row('Actual wt. of vehicle', v.actWt, 'w')}${row('Overloaded vehicle Fees', v.ovFee, 'w')}${row('Total Fees', 'Rs.' + total, 'w b')}
  <hr><div class="c">${e(v.n1)}<br>${e(v.n2)}<br>${e(v.n3)}</div>`;
}
const LABELS: any = { h1: 'Heading line 1', h2: 'Heading line 2', plaza: 'Toll plaza name', section: 'Section', operator: 'Booth & operator', ovTitle: 'Overload heading', stdWt: 'Standard weight', actWt: 'Actual weight', ovFee: 'Overload fee', total: 'Total fees', n1: 'Note 1', n2: 'Note 2', n3: 'Last line' };

export default function Slip() {
  const [d, setD] = useState<any>(null);
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [t, setT] = useState<any>({ category: '', amount: '' });
  const [s, setS] = useState<any>(EMPTY_SLIP);

  const load = async () => {
    try {
      setLoading(true);
      const data = await api('/merchant/setup');
      setD(data);
      setMsg('');
      if (s.booth_id) {
        const saved = data.slips?.find((x: any) => x.booth_id === s.booth_id);
        setS(saved ? { ...EMPTY_SLIP, ...saved } : { ...EMPTY_SLIP, booth_id: s.booth_id });
      }
    } catch (e: any) {
      setMsg(e.message || 'Unable to load slip settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const send = async (path: string, method: string, body?: any) => {
    try {
      setLoading(true);
      await api('/merchant' + path, { method, body });
      setMsg('Saved successfully.');
      await load();
    } catch (e: any) {
      setMsg(e.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  const pick = (f?: File) => {
    if (!f) return;
    if (f.size > 500000) {
      setMsg('Image must be under 500 KB');
      return;
    }
    const r = new FileReader();
    r.onload = () => setT((x: any) => ({ ...x, scanner_image: r.result }));
    r.readAsDataURL(f);
  };

  const field = (key: string, label: string, max = 160) => (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      <input
        className="input w-full"
        maxLength={max}
        placeholder={label}
        value={s[key] || ''}
        onChange={e => setS((old: any) => ({ ...old, [key]: e.target.value }))}
      />
    </label>
  );

  const selectBooth = (id: string) => {
    const saved = d?.slips?.find((x: any) => x.booth_id === id);
    setS(saved ? { ...EMPTY_SLIP, ...saved } : { ...EMPTY_SLIP, booth_id: id });
  };

  return (
    <>
      <PageHead title="Vehicle types & booth slip" sub="Manage vehicle charges and the receipt printed by each booth." />
      <Alert>{msg}</Alert>

      {d && (
        <div className="mx-auto max-w-3xl space-y-4">
          <Card>
            <div className="space-y-3 p-4">
              <h2 className="text-lg font-semibold">Vehicle types and toll charges</h2>
              <input
                className="input w-full"
                placeholder="Vehicle type (Car, LCV, Bus, Truck...)"
                value={t.category}
                onChange={e => setT({ ...t, category: e.target.value })}
              />
              <input
                className="input w-full"
                type="number"
                min="0"
                step="0.01"
                placeholder="Toll amount"
                value={t.amount}
                onChange={e => setT({ ...t, amount: e.target.value })}
              />
              <input className="input w-full" maxLength={1} placeholder="Shortcut key (jaise C)" value={t.shortcut || ''} onChange={e => setT({ ...t, shortcut: e.target.value.toUpperCase() })} />
              <input className="input w-full" type="number" min="0" max="200" placeholder="Non-FASTag fine % (25)" value={t.fine_percent ?? ''} onChange={e => setT({ ...t, fine_percent: e.target.value })} />
              <label className="flex items-center gap-2"><input type="checkbox" checked={t.enabled !== false} onChange={e => setT({ ...t, enabled: e.target.checked })} /> Enabled (window app mein dikhega)</label>
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => pick(e.target.files?.[0])} />
              {t.scanner_image && <img src={t.scanner_image} alt="Vehicle scanner" width={90} />}
              <button
                className="btn btn-primary w-full py-3 font-bold shadow-lg"
                disabled={loading || !t.category.trim() || t.amount === ''}
                onClick={() => send('/types', 'PUT', {
                  category: t.category.trim(),
                  amount: t.amount,
                  scanner_image: t.scanner_image || undefined,
                  shortcut: t.shortcut || '', enabled: t.enabled !== false, fine_percent: t.fine_percent ?? 25,
                })}
              >
                Save vehicle type
              </button>

              <div className="space-y-2">
                {(d.types || []).map((x: any) => (
                  <div key={x.category} className="flex flex-wrap items-center justify-between gap-2 border-t py-2">
                    <div className="flex items-center gap-2">
                      {x.scanner_image && <img src={x.scanner_image} alt="" width={38} />}
                      <span>{x.category} · ₹{x.amount} · Key {x.shortcut || '-'} · Fine {x.fine_percent ?? 25}% {x.enabled === false ? '· Disabled' : ''}</span>
                    </div>
                    <div className="flex gap-2">
                      <button className="btn btn-ghost" onClick={() => setT({ ...x })}>Edit</button>
                      <button className="btn btn-ghost" onClick={() => confirm(`Delete ${x.category}?`) && send(`/types/${encodeURIComponent(x.category)}`, 'DELETE')}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <div className="space-y-3 p-4">
              <h2 className="text-lg font-semibold">Booth-wise receipt settings</h2>
              <label className="block space-y-1">
                <span className="text-sm font-medium">Select booth</span>
                <select className="input w-full" value={s.booth_id} onChange={e => selectBooth(e.target.value)}>
                  <option value="">Select booth</option>
                  {(d.booths || []).map((b: any) => (
                    <option key={b._id} value={b._id}>{b.number} · {b.name}</option>
                  ))}
                </select>
              </label>

              {s.booth_id && (
                <>
                  {Object.entries(DEF).map(([k, def]) => (
                    <label key={k} className="block"><span className="text-xs text-muted">{LABELS[k]}</span>
                      <input className="input w-full" maxLength={200} value={s.data?.[k] ?? def} onChange={e => setS((old: any) => ({ ...old, data: { ...old.data, [k]: e.target.value } }))} />
                    </label>
                  ))}
                  <button className="btn btn-primary" disabled={loading} onClick={() => send('/slip', 'PUT', { booth_id: s.booth_id, data: { ...DEF, ...s.data } })}>Save this booth slip</button>
                  <iframe title="Slip preview" className="mx-auto block w-[80mm] rounded bg-white" style={{ height: '125mm' }} srcDoc={slipDoc({ ticket_no: '425860', vehicle_no: 'UP70FJ8029', category: t.category || 'CAR', amount: t.amount || 50 }, s.data, 80, '')} />
                </>
              )}
            </div>
          </Card>
        </div>
      )}

      {!d && loading && <p className="p-4 text-sm">Loading slip settings...</p>}
    </>
  );
}