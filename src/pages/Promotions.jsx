import { useState } from 'react';
import { Gift, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Btn, Card, ask, toast } from '../ui.jsx';
import { Lbl, Modal } from './FinanceFunds.jsx';
import { money, ymd, addDays } from '../store.jsx';

// ponytail: dữ liệu mẫu nằm trong state của trang — nối API khuyến mãi và tự áp vào đặt phòng khi có backend
const T0 = ymd(new Date());
const SEED = [
  { id: 1, name: 'Đặt sớm 30 ngày', code: 'EARLY30', kind: '%', val: 15, from: T0, to: addDays(T0, 90), used: 12, on: true },
  { id: 2, name: 'Khách thân thiết', code: 'LOYAL', kind: '%', val: 10, from: T0, to: addDays(T0, 365), used: 31, on: true },
  { id: 3, name: 'Giảm cuối tuần', code: 'WEEKEND', kind: 'đ', val: 200000, from: addDays(T0, -60), to: addDays(T0, -5), used: 8, on: true },
  { id: 4, name: 'Combo 3 đêm', code: 'STAY3', kind: '%', val: 20, from: addDays(T0, 14), to: addDays(T0, 60), used: 0, on: true }];
const EMPTY = { name: '', code: '', kind: '%', val: '', from: T0, to: addDays(T0, 30), on: true };
const stOf = p => !p.on ? ['Tạm dừng', 'bg-slate-100 text-slate-600'] : p.to < T0 ? ['Hết hạn', 'bg-red-50 text-red-700'] : p.from > T0 ? ['Sắp diễn ra', 'bg-amber-50 text-amber-700'] : ['Đang chạy', 'bg-green-50 text-green-700'];
const FILTERS = ['Tất cả', 'Đang chạy', 'Sắp diễn ra', 'Hết hạn', 'Tạm dừng'];

export default function Promotions() {
  const [list, setList] = useState(SEED), [q, setQ] = useState(''), [flt, setFlt] = useState('Tất cả'), [f, setF] = useState(null);
  const shown = list.filter(p => (p.name + p.code).toLowerCase().includes(q.toLowerCase()) && (flt === 'Tất cả' || stOf(p)[0] === flt)), set = x => setF({ ...f, ...x });
  const stat = [['Tổng chương trình', list.length], ['Đang chạy', list.filter(p => stOf(p)[0] === 'Đang chạy').length], ['Lượt đã dùng', list.reduce((s, p) => s + p.used, 0)]];
  const val = p => p.kind === '%' ? `${p.val}%` : `${money(p.val)} ₫`;
  const save = () => {
    const code = f.code.trim().toUpperCase();
    if (!f.name.trim() || !code || !(+f.val > 0)) return toast('Nhập tên, mã và mức giảm lớn hơn 0', true);
    if (f.kind === '%' && +f.val > 100) return toast('Mức giảm tối đa 100%', true);
    if (f.to < f.from) return toast('Ngày kết thúc phải sau ngày bắt đầu', true);
    if (list.some(p => p.code === code && p.id !== f.id)) return toast('Mã khuyến mãi đã tồn tại', true);
    const n = { ...f, name: f.name.trim(), code, val: +f.val };
    setList(f.id ? list.map(p => p.id === f.id ? n : p) : [{ ...n, id: Date.now(), used: 0 }, ...list]); setF(null); toast(f.id ? 'Đã lưu khuyến mãi' : 'Đã tạo khuyến mãi');
  };
  const del = async p => { if (await ask(`Xoá khuyến mãi "${p.name}"?`, { ok: 'Xoá', danger: true })) { setList(list.filter(x => x.id !== p.id)); toast('Đã xoá khuyến mãi'); } };
  return <>
    <div className="grid grid-cols-3 max-md:grid-cols-1 gap-3 mb-4">{stat.map(([l, v]) => <Card key={l} className="p-4"><div className="text-sm text-slate-500">{l}</div><div className="text-2xl font-bold text-ink mt-1">{v}</div></Card>)}</div>
    <Card className="p-4 mb-4 flex items-center gap-3 max-md:flex-wrap">
      <label className="relative w-72 max-md:w-full"><Search className="w-4 h-4 absolute left-3.5 top-[14px] text-slate-400" /><input className="field !pl-10 !h-11" placeholder="Tìm tên hoặc mã khuyến mãi..." value={q} onChange={e => setQ(e.target.value)} /></label>
      <div className="flex flex-wrap gap-1.5 flex-1">{FILTERS.map(o => <button key={o} type="button" onClick={() => setFlt(o)} className={`px-3 py-1.5 rounded-full border text-sm ${flt === o ? 'bg-ink text-white border-ink' : 'bg-white text-slate-600 border-slate-200 hover:border-ink'}`}>{o}</button>)}</div>
      <Btn onClick={() => setF(EMPTY)}><Plus className="w-4 h-4 inline mr-1.5 -mt-0.5" />Thêm khuyến mãi</Btn></Card>
    <div className="md:hidden space-y-3">{shown.map(p => <Card key={p.id} className="p-4"><div className="flex justify-between gap-2"><b className="text-ink">{p.name}</b><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium h-fit ${stOf(p)[1]}`}>{stOf(p)[0]}</span></div>
      <div className="text-sm text-slate-500 mt-1">{p.code} · giảm {val(p)} · {p.used} lượt</div><div className="text-xs text-slate-400">{p.from} → {p.to}</div>
      <div className="mt-3 flex gap-2"><Btn kind="ghost" className="flex-1" onClick={() => setF(p)}>Sửa</Btn><Btn kind="ghost" onClick={() => del(p)}>Xoá</Btn></div></Card>)}</div>
    <Card className="overflow-hidden max-md:hidden"><table className="w-full text-sm"><thead><tr className="border-b bg-slate-50/60 text-slate-500">{['Chương trình', 'Mã', 'Mức giảm', 'Thời gian', 'Đã dùng', 'Trạng thái', 'Bật', ''].map(h => <th key={h} className="px-5 py-3 text-left font-medium">{h}</th>)}</tr></thead>
      <tbody>{shown.map(p => <tr key={p.id} className="border-b last:border-0"><td className="px-5 py-3.5 font-medium text-ink">{p.name}</td><td className="px-5"><code className="rounded bg-slate-100 px-2 py-0.5 text-xs">{p.code}</code></td><td className="px-5 font-semibold">{val(p)}</td><td className="px-5 text-slate-600">{p.from} → {p.to}</td><td className="px-5">{p.used}</td>
        <td className="px-5"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${stOf(p)[1]}`}>{stOf(p)[0]}</span></td>
        <td className="px-5"><input type="checkbox" title="Bật / tạm dừng" checked={p.on} onChange={() => setList(list.map(x => x.id === p.id ? { ...x, on: !x.on } : x))} /></td>
        <td className="px-5 text-right whitespace-nowrap"><button type="button" title="Sửa" className="p-1.5 text-slate-500 hover:text-ink" onClick={() => setF(p)}><Pencil className="w-4 h-4" /></button><button type="button" title="Xoá" className="p-1.5 text-slate-500 hover:text-red-600" onClick={() => del(p)}><Trash2 className="w-4 h-4" /></button></td></tr>)}</tbody></table></Card>
    {!shown.length && <Card className="py-14 text-center text-slate-400"><Gift className="w-8 h-8 mx-auto mb-2" />Không có khuyến mãi phù hợp</Card>}
    {f && <Modal title={f.id ? 'Sửa khuyến mãi' : 'Thêm khuyến mãi'} onClose={() => setF(null)}><div className="space-y-3.5">
      <Lbl l="Tên chương trình"><input className="field" value={f.name} onChange={e => set({ name: e.target.value })} /></Lbl>
      <Lbl l="Mã áp dụng"><input className="field uppercase" value={f.code} onChange={e => set({ code: e.target.value })} /></Lbl>
      <div className="grid grid-cols-2 gap-3"><Lbl l="Loại giảm"><select className="field" value={f.kind} onChange={e => set({ kind: e.target.value })}><option value="%">Theo %</option><option value="đ">Số tiền (₫)</option></select></Lbl><Lbl l="Mức giảm"><input type="number" min="0" className="field" value={f.val} onChange={e => set({ val: e.target.value })} /></Lbl></div>
      <div className="grid grid-cols-2 gap-3"><Lbl l="Từ ngày"><input type="date" className="field" value={f.from} onChange={e => set({ from: e.target.value })} /></Lbl><Lbl l="Đến ngày"><input type="date" className="field" value={f.to} onChange={e => set({ to: e.target.value })} /></Lbl></div>
      <div className="flex justify-end gap-2 pt-2"><Btn kind="ghost" onClick={() => setF(null)}>Huỷ</Btn><Btn onClick={save}>Lưu</Btn></div></div></Modal>}
  </>;
}
