import { useState } from 'react';
import { Banknote, CheckCircle2, Undo2, Wrench, XCircle } from 'lucide-react';
import { approveRequest, useFin } from '../finStore.js';
import { Btn, Card, Tabs, ask, toast } from '../ui.jsx';
import { Lbl, Modal, dmy } from './FinanceFunds.jsx';
import { addBlock, decide, requestDelete, updBlock, useMaint } from '../maintStore.js';

const ms = s => new Date(s).getTime(), p2 = n => String(n).padStart(2, '0'), fmt = t => { const x = new Date(t); return `${x.getFullYear()}-${p2(x.getMonth() + 1)}-${p2(x.getDate())}T${p2(x.getHours())}:${p2(x.getMinutes())}`; };
export const fdt = s => `${s.slice(11, 16)} ${dmy(s.slice(0, 10))}`;

// Tạo / sửa lịch bảo trì của 1 phòng theo khoảng thời gian. init: { id } để sửa, hoặc { room, from, to } để tạo
export function MaintModal({ init, rooms, bks, onClose }) {
  const { blocks } = useMaint(), cur = init.id ? blocks.find(b => b.id === init.id) : null, now = Date.now();
  const [f, setF] = useState(() => cur ? { room: cur.room, from: cur.from, to: cur.to, reason: cur.reason, done: !!cur.done } : { room: init.room || rooms[0], from: init.from ? fmt(init.from) : fmt(now), to: init.to ? fmt(init.to) : fmt(now + 864e5), reason: '', done: false }),
    [del, setDel] = useState(false), [why, setWhy] = useState(''), lock = !!cur?.del, set = p => setF(o => ({ ...o, ...p }));
  const a = ms(f.from), b = ms(f.to), shift = h => set({ to: fmt(b + h * 36e5) });
  const clash = !f.done && bks.find(k => k.room === f.room && !['Đã trả phòng', 'No-show'].includes(k.st) && ms(`${k.arrD}T${k.arrT}`) < b && ms(`${k.depD}T${k.depT}`) > a),
    dup = !f.done && blocks.find(k => !k.done && k.room === f.room && k.id !== cur?.id && ms(k.from) < b && ms(k.to) > a),
    err = !(b > a) ? 'Thời gian kết thúc phải sau thời gian bắt đầu' : clash ? `Trùng đơn ${clash.code} (${clash.guest}) trong phòng ${f.room}` : dup ? `Trùng lịch bảo trì khác của phòng ${f.room} (${fdt(dup.from)} – ${fdt(dup.to)})` : '';
  const save = () => { if (err) return toast(err, true); if (!f.reason.trim()) return toast('Nhập lý do / nội dung sửa chữa', true);
    cur ? updBlock(cur.id, { ...f, reason: f.reason.trim() }) : addBlock({ ...f, reason: f.reason.trim() }); toast(f.done ? 'Đã hoàn tất lịch bảo trì' : cur ? 'Đã cập nhật lịch bảo trì' : `Đã đặt bảo trì phòng ${f.room}`); onClose(); };
  const send = () => { if (!why.trim()) return toast('Nhập lý do xóa để quản lý xem xét', true); requestDelete(cur.id, why.trim()); toast('Đã gửi yêu cầu xóa, chờ quản lý duyệt'); onClose(); };
  const chip = (l, fn, on) => <button type="button" disabled={lock} onClick={fn} className={`px-3 h-8 rounded-full border text-xs font-medium disabled:opacity-40 ${on ? 'bg-emerald-600 text-white border-emerald-600 font-semibold' : 'hover:bg-slate-50'}`}>{l}</button>;
  return <Modal title={cur ? `Lịch bảo trì phòng ${cur.room}` : 'Đặt bảo trì phòng'} w={560} onClose={onClose}>
    {lock && <div className="mb-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm px-3 py-2.5">Đang chờ quản lý duyệt xóa — tạm thời không sửa được lịch này.</div>}
    <div className="space-y-4">
      <Lbl l="Phòng"><select className="field" disabled={!!cur || lock} value={f.room} onChange={e => set({ room: e.target.value })}>{rooms.map(r => <option key={r}>{r}</option>)}</select></Lbl>
      <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4"><Lbl l="Bắt đầu"><input type="datetime-local" className="field" disabled={lock} value={f.from} onChange={e => e.target.value && set({ from: e.target.value })} /></Lbl>
        <Lbl l="Kết thúc dự kiến"><input type="datetime-local" className="field" disabled={lock} value={f.to} min={f.from} onChange={e => e.target.value && set({ to: e.target.value })} /></Lbl></div>
      {cur && <div className="flex flex-wrap gap-2 items-center"><span className="text-xs text-slate-500">Trạng thái:</span>{chip('Rút ngắn 2 giờ', () => shift(-2))}{chip('Kéo dài 2 giờ', () => shift(2))}{chip('Kéo dài 1 ngày', () => shift(24))}{chip('Kết thúc ngay', () => set({ to: fmt(Math.max(now, a + 6e4)) }))}{chip('Đã hoàn tất', () => set({ done: !f.done }), f.done)}</div>}
      <Lbl l="Lý do / nội dung sửa chữa"><textarea rows={3} className="field" disabled={lock} placeholder="VD: Sửa điều hòa, thay ga giường..." value={f.reason} onChange={e => set({ reason: e.target.value })} /></Lbl>
      {err && <p className="text-sm text-red-600">{err}</p>}
      {del && <div className="rounded-lg border border-red-200 bg-red-50/50 p-3 space-y-2"><div className="text-sm font-semibold text-red-700">Xóa cần quản lý xác nhận</div><textarea rows={2} className="field" autoFocus placeholder="Lý do xóa lịch bảo trì..." value={why} onChange={e => setWhy(e.target.value)} /><div className="flex gap-2 justify-end"><Btn kind="ghost" onClick={() => setDel(false)}>Thôi</Btn><Btn onClick={send}>Gửi yêu cầu xóa</Btn></div></div>}</div>
    <div className="flex items-center gap-2 mt-6 pt-4 border-t">{cur && !lock && !del && <button type="button" className="h-10 px-4 rounded-lg border border-red-200 text-red-600 font-semibold hover:bg-red-50" onClick={() => setDel(true)}>Xóa</button>}<div className="flex-1" />
      <button type="button" className="h-10 px-5 rounded-lg border font-semibold hover:bg-slate-50" onClick={onClose}>{lock ? 'Đóng' : 'Huỷ'}</button>{!lock && <button type="button" className="h-10 px-6 rounded-lg bg-ink text-white font-semibold" onClick={save}>Lưu</button>}</div></Modal>;
}

// Màn quản lý duyệt các yêu cầu lễ tân gửi lên: xóa lịch bảo trì, hoàn tiền, phiếu chi
const KIND = { maint: ['Xóa lịch bảo trì', Wrench], refund: ['Hoàn tiền', Undo2], chi: ['Chi', Banknote] };
// Hai nhóm duyệt: Thu chi (hoàn tiền, phiếu chi) và Phòng (lịch bảo trì)
const GRP = { fin: ['Thu chi', ['refund', 'chi']], room: ['Phòng', ['maint']] }, GOF = Object.fromEntries(Object.entries(GRP).flatMap(([g, [, ks]]) => ks.map(k => [k, g])));
export default function Approvals() {
  const { reqs } = useMaint(), [fin] = useFin(), [tab, setTab] = useState('wait'), [kind, setKind] = useState('all'), [sel, setSel] = useState([]),
    all = [...reqs.map(r => ({ key: 'm' + r.id, kind: 'maint', id: r.id, status: r.status, title: `Xóa lịch bảo trì · Phòng ${r.room}`, lines: [`${fdt(r.from)} → ${fdt(r.to)} · ${r.why}`, `Lý do xóa: ${r.reason}`], by: r.by, at: r.at, by2: r.by2, at2: r.at2 })),
      ...fin.requests.map(r => ({ ...r, key: 'f' + r.id }))],
    inTab = all.filter(x => (tab === 'wait') === (x.status === 'Chờ duyệt')), rows = inTab.filter(x => kind === 'all' || GOF[x.kind] === kind), waits = rows.filter(x => x.status === 'Chờ duyệt'),
    picked = waits.filter(x => sel.includes(x.key)), allOn = waits.length > 0 && picked.length === waits.length, cnt = k => inTab.filter(x => k === 'all' || GOF[x.kind] === k).length, tick = (list, on) => setSel(on ? [...new Set([...sel, ...list.map(x => x.key)])] : sel.filter(k => !list.some(x => x.key === k)));
  const run = async (list, ok) => { if (!list.length) return; const n = list.length;
    if (!(await ask(ok ? `Duyệt ${n} yêu cầu? Hoàn tiền và phiếu chi sẽ được ghi nhận, lịch bảo trì bị xóa sẽ mở bán lại.` : `Từ chối ${n} yêu cầu?`, { title: ok ? 'Duyệt yêu cầu' : 'Từ chối yêu cầu', ok: ok ? 'Duyệt' : 'Từ chối', danger: ok && list.some(x => x.kind === 'maint') }))) return;
    list.forEach(x => x.kind === 'maint' ? decide(x.id, ok) : approveRequest(x.id, ok)); setSel(sel.filter(k => !list.some(x => x.key === k))); toast(ok ? `Đã duyệt ${n} yêu cầu` : `Đã từ chối ${n} yêu cầu`); };
  return <>
    <Tabs equal value={tab} onChange={t => { setTab(t); setSel([]); }} items={[['wait', `Chờ duyệt (${all.filter(x => x.status === 'Chờ duyệt').length})`], ['done', 'Đã xử lý']]} />
    <div className="flex flex-wrap items-center gap-2 mb-3 min-h-9">{[['all', 'Tất cả'], ...Object.entries(GRP).map(([k, v]) => [k, v[0]])].map(([k, l]) => <button key={k} type="button" onClick={() => { setKind(k); setSel([]); }} className={`px-3.5 h-9 rounded-full border text-sm ${kind === k ? 'bg-ink text-white border-ink font-semibold' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>{l} <span className="opacity-70">{cnt(k)}</span></button>)}
      {waits.length > 0 && <><div className="flex-1" /><Btn kind="ghost" className="!h-9 !py-0" disabled={!picked.length} onClick={() => run(picked, false)}>Từ chối đã chọn</Btn><Btn className="!h-9 !py-0" disabled={!picked.length} onClick={() => run(picked, true)}>Duyệt đã chọn{picked.length ? ` (${picked.length})` : ''}</Btn></>}</div>
    <div className="space-y-6">{Object.entries(GRP).filter(([g]) => kind === 'all' || kind === g).map(([g, [gl]]) => { const gr = rows.filter(x => GOF[x.kind] === g), gw = gr.filter(x => x.status === 'Chờ duyệt'), gOn = gw.length > 0 && gw.every(x => sel.includes(x.key)); return <section key={g}>
      <div className="flex items-center gap-3 mb-2.5 pb-2 border-b min-h-9"><h3 className="font-semibold text-ink">{gl}</h3><span className="text-sm text-slate-500">{gr.length} yêu cầu</span><div className="flex-1" />{gw.length > 0 && <label className="inline-flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={gOn} onChange={() => tick(gw, !gOn)} />Chọn tất cả ({gw.length})</label>}</div>
      <Card className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-slate-50/60"><th className="w-10 px-4" /><th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">Loại</th><th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">Nội dung</th><th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">Chi tiết</th><th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">Số tiền</th><th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">Người gửi</th><th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">Gửi lúc</th><th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">Trạng thái</th><th className="px-4 py-3 w-px" /></tr></thead>
        <tbody>{gr.map(r => { const [kl, Ic] = KIND[r.kind], wait = r.status === 'Chờ duyệt', amt = r.p?.amt ?? r.p?.amount; return <tr key={r.key} className={`border-b last:border-0 align-middle ${sel.includes(r.key) ? 'bg-brand/5' : ''}`}>
          <td className="px-4">{wait && <input type="checkbox" checked={sel.includes(r.key)} onChange={() => setSel(sel.includes(r.key) ? sel.filter(k => k !== r.key) : [...sel, r.key])} />}</td>
          <td className="px-4 py-3 whitespace-nowrap"><span className="inline-flex items-center gap-2"><span className="w-8 h-8 rounded-lg bg-slate-100 grid place-items-center text-slate-500"><Ic className="w-4 h-4" /></span><span className="font-medium text-ink">{kl}</span></span></td>
          <td className="px-4 font-semibold text-ink whitespace-nowrap">{r.title}</td>
          <td className="px-4 py-2 min-w-[240px] max-w-[360px]">{r.lines.map((l, i) => <div key={i} className={i ? 'text-xs text-slate-500' : 'text-slate-700'}>{l}</div>)}</td>
          <td className="px-4 text-right font-semibold whitespace-nowrap">{amt != null ? amt.toLocaleString('vi-VN') + 'đ' : '—'}</td>
          <td className="px-4 whitespace-nowrap">{r.by}</td><td className="px-4 text-xs text-slate-500 whitespace-nowrap">{r.at}</td>
          <td className="px-4 whitespace-nowrap"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${wait ? 'bg-amber-50 text-amber-700' : r.status === 'Đã duyệt' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{r.status}</span>{r.at2 && <div className="mt-0.5 text-[11px] text-slate-400">{r.by2} · {r.at2}</div>}</td>
          <td className="px-4 py-2 whitespace-nowrap text-right">{wait && <div className="inline-flex gap-2"><Btn kind="ghost" className="!h-9 !py-0 !px-3" onClick={() => run([r], false)}><XCircle className="w-4 h-4 mr-1 inline" />Từ chối</Btn><Btn className="!h-9 !py-0 !px-3" onClick={() => run([r], true)}><CheckCircle2 className="w-4 h-4 mr-1 inline" />Duyệt</Btn></div>}</td></tr>; })}
        {!gr.length && <tr><td colSpan={9} className="py-8 text-center text-slate-400">{tab === 'wait' ? 'Không có yêu cầu nào đang chờ duyệt' : 'Chưa có yêu cầu nào được xử lý'}</td></tr>}</tbody></table></Card>
    </section>; })}</div></>;
}
