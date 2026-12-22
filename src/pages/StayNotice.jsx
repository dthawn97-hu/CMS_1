import { useMemo, useState } from 'react';
import { Download, Pencil, Trash2 } from 'lucide-react';
import { ExportBtn, Btn, ask, toast } from '../ui.jsx';
import { Filters, Lbl, Modal, Table, dmy } from './FinanceFunds.jsx';

// ponytail: dữ liệu mẫu nằm trong state của trang (chưa có API cổng thông báo lưu trú) — nối API / xuất đúng mẫu Excel của công an khi có chuẩn nộp
const OPT = {
  sex: ['M - Nam', 'F - Nữ'],
  nat: ['VNM - Việt Nam'],
  doc: ['1 - Thẻ CCCD', '2 - CMND', '3 - Hộ chiếu', '4 - Giấy tờ khác'],
  res: ['1 - Thường trú', '2 - Tạm trú'],
  prov: ['101 - TP. Hà Nội', '79 - TP. Hồ Chí Minh', '48 - TP. Đà Nẵng', '92 - TP. Cần Thơ', '31 - TP. Hải Phòng'],
  why: ['1 - Du lịch', '2 - Công tác', '3 - Thăm thân', '4 - Học tập', '5 - Khác'] };
const SEED = [{ id: 1, name: '[TEST] NGUYỄN QUANG MINH', dob: '1999-02-10', sex: 'M - Nam', nat: 'VNM - Việt Nam', doc: '1 - Thẻ CCCD', docName: '', docNo: '034099009984', phone: '03669541874', res: '1 - Thường trú', prov: '101 - TP. Hà Nội', ward: '101900565 - Xã Gia Lâm', addr: 'Ngõ 3/6A', from: '2026-03-20', to: '2026-04-30', room: '205A0', why: '4 - Học tập', whyTxt: '', note: '' }];
const COLS = [['name', 'Họ tên (*)'], ['dob', 'Ngày sinh (*)'], ['sex', 'Giới tính (*)'], ['nat', 'Quốc tịch (*)'], ['doc', 'Loại giấy tờ (*)'], ['docName', 'Tên giấy tờ'], ['docNo', 'Số giấy tờ (*)'], ['phone', 'Số điện thoại'], ['res', 'Nơi cư trú hiện nay'], ['prov', 'Tỉnh/Thành phố'], ['ward', 'Phường/Xã/Đặc khu'], ['addr', 'Địa chỉ chi tiết'], ['from', 'Ngày đến (*)'], ['to', 'Ngày đi dự kiến (*)'], ['room', 'Số phòng/Khóa'], ['why', 'Lý do cư trú (*)'], ['whyTxt', 'Nhập lý do'], ['note', 'Ghi chú']];
const D = ['dob', 'from', 'to'], show = (r, k) => D.includes(k) ? (r[k] ? dmy(r[k]) : '') : r[k];

export default function StayNotice() {
  const [rows, setRows] = useState(SEED), [q, setQ] = useState(''), [f, setF] = useState(null), [d1, setD1] = useState(''), [d2, setD2] = useState('');
  const list = useMemo(() => rows.filter(r => (!d1 || r.from >= d1) && (!d2 || r.from <= d2) && `${r.name} ${r.docNo} ${r.phone} ${r.room}`.toLowerCase().includes(q.trim().toLowerCase())), [rows, q, d1, d2]);
  const set = p => setF(x => ({ ...x, ...p }));
  const save = () => {
    const miss = [['name', 'Họ tên'], ['dob', 'Ngày sinh'], ['docNo', 'Số giấy tờ'], ['from', 'Ngày đến'], ['to', 'Ngày đi dự kiến']].find(([k]) => !String(f[k]).trim());
    if (miss) return toast(`Nhập ${miss[1]}`, true);
    if (f.to < f.from) return toast('Ngày đi phải sau ngày đến', true);
    if (f.doc.startsWith('4') && !f.docName.trim()) return toast('Nhập tên giấy tờ khi chọn giấy tờ khác', true);
    if (f.why.startsWith('5') && !f.whyTxt.trim()) return toast('Nhập lý do cư trú khi chọn "Khác"', true);
    setRows(x => x.map(r => r.id === f.id ? f : r)); toast('Đã cập nhật'); setF(null); };
  const del = async r => { if (await ask(`Xoá ${r.name} khỏi danh sách?`, { title: 'Xoá khách', ok: 'Xoá', danger: true })) { setRows(x => x.filter(y => y.id !== r.id)); toast('Đã xoá'); } };
  const exp = () => { const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`, csv = [COLS.map(c => c[1]), ...list.map(r => COLS.map(([k]) => show(r, k)))].map(l => l.map(esc).join(',')).join('\r\n');
    Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })), download: 'thong-bao-luu-tru.csv' }).click(); };
  const sel = (k, l, o) => <Lbl l={l}><select className="field" value={f[k]} onChange={e => set({ [k]: e.target.value })}>{o.map(v => <option key={v}>{v}</option>)}</select></Lbl>;
  const inp = (k, l, p = {}) => <Lbl l={l}><input className="field" value={f[k]} onChange={e => set({ [k]: e.target.value })} {...p} /></Lbl>;
  return <><div className="text-center mb-5"><h2 className="font-serif font-bold text-ink text-xl max-md:text-base uppercase">Danh sách thông báo lưu trú cho công dân Việt Nam</h2><p className="text-sm text-red-600 italic mt-1">(*Lưu ý: Người khai báo chịu trách nhiệm trước pháp luật về các nội dung thông tin cung cấp)</p></div>
    <Filters><Lbl l="Ngày đến từ" className="w-44 max-md:!w-full"><input type="date" className="field" value={d1} onChange={e => setD1(e.target.value)} /></Lbl><Lbl l="đến" className="w-44 max-md:!w-full"><input type="date" className="field" value={d2} min={d1} onChange={e => setD2(e.target.value)} /></Lbl>
      <Lbl l="Tìm kiếm" className="flex-1 min-w-[200px] max-md:basis-full"><input className="field" placeholder="Tên, số giấy tờ, SĐT, số phòng..." value={q} onChange={e => setQ(e.target.value)} /></Lbl><ExportBtn onClick={exp}><Download className="w-4 h-4 inline -mt-0.5 mr-1.5" />Xuất Excel (CSV)</ExportBtn></Filters>
    <Table nowrap tIdx={0} sIdx={1} empty="Chưa có khách nào cần thông báo lưu trú" cols={[...COLS.map(c => c[1]), 'Thao tác']}
      rows={list.map(r => [...COLS.map(([k]) => k === 'name' ? <b className="whitespace-nowrap">{r.name}</b> : <span className="whitespace-nowrap">{show(r, k)}</span>), <div className="flex gap-3 justify-end"><button type="button" title="Sửa" className="text-slate-500 hover:text-ink" onClick={() => setF({ ...r })}><Pencil className="w-4 h-4" /></button><button type="button" title="Xoá" className="text-red-500" onClick={() => del(r)}><Trash2 className="w-4 h-4" /></button></div>])} />
    {f && <Modal title={'Sửa thông tin lưu trú'} w={760} onClose={() => setF(null)}>
      <div className="grid grid-cols-2 max-md:grid-cols-1 gap-4 max-h-[65vh] overflow-y-auto px-0.5">
        {inp('name', 'Họ tên (*)', { autoFocus: true, placeholder: 'Họ và tên gồm chữ cái và ký tự' })}{inp('dob', 'Ngày sinh (*)', { type: 'date' })}
        {sel('sex', 'Giới tính (*)', OPT.sex)}{sel('nat', 'Quốc tịch (*)', OPT.nat)}
        {sel('doc', 'Loại giấy tờ (*)', OPT.doc)}{f.doc.startsWith('4') ? inp('docName', 'Tên giấy tờ (*)') : <div className="max-md:hidden" />}
        {inp('docNo', 'Số giấy tờ (*)', { placeholder: 'Số giấy tờ' })}{inp('phone', 'Số điện thoại', { inputMode: 'tel' })}
        {sel('res', 'Nơi cư trú hiện nay', OPT.res)}{sel('prov', 'Tỉnh/Thành phố', OPT.prov)}
        {inp('ward', 'Phường/Xã/Đặc khu', { placeholder: 'VD: 101900565 - Xã Gia Lâm' })}{inp('addr', 'Địa chỉ chi tiết', { placeholder: 'Số nhà, ngõ, đường...' })}
        {inp('from', 'Ngày đến (*)', { type: 'date' })}{inp('to', 'Ngày đi dự kiến (*)', { type: 'date', min: f.from })}
        {inp('room', 'Số phòng/Khóa')}{sel('why', 'Lý do cư trú (*)', OPT.why)}
        {f.why.startsWith('5') && inp('whyTxt', 'Nhập lý do (*)')}
        <Lbl l="Ghi chú" className="col-span-2 max-md:col-span-1"><textarea rows={2} className="field" value={f.note} onChange={e => set({ note: e.target.value })} /></Lbl></div>
      <div className="flex gap-3 mt-5"><button type="button" className="flex-1 h-11 rounded-lg border font-medium" onClick={() => setF(null)}>Huỷ</button><button type="button" className="flex-1 h-11 rounded-lg bg-ink text-white font-semibold" onClick={save}>Lưu</button></div></Modal>}</>;
}
