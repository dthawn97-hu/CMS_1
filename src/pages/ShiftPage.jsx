import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronDown, ChevronRight, Circle, CloudUpload, Handshake, Printer } from 'lucide-react';
import { money, useDB } from '../store.jsx';
import { Btn, Card, ask, toast } from '../ui.jsx';
import { Underline } from './FinanceFunds.jsx';
import { useFin, uid } from '../finStore.js';
import { ShiftLogs } from './ShiftManage.jsx';

// ponytail: dữ liệu ca mẫu, chỉ nằm trong state của trang (PMS chưa có backend) — nối API khi có PMS
const OPENED = '06/11/2026 03:39', OPENING = 500000, STAFF = ['Smoke Test Admin', 'Lễ tân A', 'Lễ tân B'];
const P = (no, room, guest, pid, text, amount, method, time, type = 'thu', by = '') => ({ no, room, guest, pid, text, amount, method, time, type, by });
const PAY = [
  P('F-8AB9C1E9', '203', 'Yan Xiao', '8e4b11a4', 'Thanh toán tiền mặt', 770000, 'Tiền mặt', '06/11/26 12:15'),
  P('F-CK-0003', '204', 'Lê Văn C', 'a19f33e0', 'Chuyển khoản đặt cọc', 200000, 'Chuyển khoản NH', '12/11/26 15:02'),
  P('PC-0001', '—', 'Nhà cung cấp vật tư', 'c0ffee01', 'Chi mua vật tư buồng phòng', 300000, 'Tiền mặt', '13/11/26 10:00', 'chi', 'Smoke Test Admin')];
const sum = (l, f = () => true) => l.filter(f).reduce((a, p) => a + p.amount, 0), N = n => money(n), Row = ({ children, cls = '' }) => <div className={`flex items-center justify-between ${cls}`}>{children}</div>;

function Handover() {
  const { db } = useDB(), [fin, setFin] = useFin(), cash = t => sum(PAY, p => p.type === t && p.method === 'Tiền mặt'), bank = t => sum(PAY, p => p.type === t && p.method !== 'Tiền mặt'),
    thu = cash('thu') + bank('thu'), chi = cash('chi') + bank('chi'), now = OPENING + cash('thu') - cash('chi');
  const [real, setReal] = useState(String(now)), [next, setNext] = useState(''), [mgr, setMgr] = useState(String(now)), [to, setTo] = useState(db.account.ho_va_ten || STAFF[0]), [note, setNote] = useState(''), [kt, setKt] = useState(false), [mTo, setMTo] = useState(''), [done, setDone] = useState(false);
  const diff = now - (+real || 0), handed = (+next || 0) + (+mgr || 0), gap = handed - (+real || 0), staff = [...new Set([db.account.ho_va_ten, ...STAFF].filter(Boolean))];
  const sh = [...fin.shifts].reverse(), sets = fin.settles || [], led = []; let balance = 0;
  const add = (at, text, by, d) => { balance += d; led.push({ at, text, by, d, bal: balance }); };
  sh.forEach((x, i) => { add(x.closed, `${x.no} bàn giao cho quản lý`, x.from, x.mgr); sets.filter(k => k.status === 'Đã xác nhận' && k.after === i + 1).forEach(k => add(k.confirmAt, `Kết toán cho ${k.to} · ${k.to} đã xác thực`, k.by, -k.amount)); });
  const waiting = sets.find(k => k.status !== 'Đã xác nhận');
  const settle = async () => { if (balance <= 0) return toast('Quỹ đang là 0, không có gì để kết toán', true); if (!mTo) return toast('Chọn quản lý nhận kết toán', true);
    if (await ask(`Gửi yêu cầu kết toán ${N(balance)}đ cho ${mTo}? Quản lý sẽ xác nhận ở màn Quản lý bàn giao ca.`, { title: 'Gửi yêu cầu kết toán', ok: 'Gửi' })) { setFin(f => ({ ...f, settles: [...(f.settles || []), { id: uid(), at: new Date().toLocaleString('vi-VN'), by: db.account.ho_va_ten || STAFF[0], to: mTo, amount: balance, status: 'Chờ xác nhận' }] })); setMTo(''); setKt(false); toast('Đã gửi yêu cầu, chờ quản lý xác nhận'); } };
  // Các việc cần làm trước khi bàn giao: tự tick theo số liệu đang nhập
  const waitReq = (fin.requests || []).filter(x => x.status === 'Chờ duyệt').length, realN = +real || 0,
    todo = [['Kiểm đếm tiền thực tế trong két', realN > 0, realN > 0 ? `Đã nhập ${N(realN)}đ` : 'Nhập ở mục 6'], ['Đối chiếu số tiền hiện tại với két', realN > 0 && diff === 0, diff === 0 ? 'Khớp sổ' : `Đang lệch ${N(Math.abs(diff))}đ`],
      ['Chia tiền bàn giao khớp tiền thực tế (7 + 8)', realN > 0 && gap === 0, gap === 0 ? 'Đã khớp' : `Đang lệch ${N(Math.abs(gap))}đ`], ['Xử lý các yêu cầu hoàn tiền / chi chờ duyệt', waitReq === 0, waitReq ? `${waitReq} yêu cầu đang chờ quản lý` : 'Không còn yêu cầu chờ'],
      ['Ghi chú việc dang dở cho ca sau (nếu có)', note.trim().length > 0, note.trim() ? 'Đã ghi chú' : 'Chưa có ghi chú']], doneN = todo.filter(x => x[1]).length;
  const L = ({ n, l, v, big, sub, blue }) => <Row cls={`${big ? 'bg-slate-100 rounded-lg px-2.5 py-3 -mx-2.5 font-semibold' : sub ? 'pl-5 text-xs py-2.5' : 'py-3'} ${blue ? 'text-brand-dark' : ''}`}><span className={blue || big ? 'font-semibold' : ''}>{n} {l}</span><span className={blue || big ? 'font-semibold' : ''}>{N(v)}</span></Row>;
  const In = ({ n, l, v, set, dis }) => <Row cls="py-2 max-md:flex-col max-md:items-stretch max-md:gap-1.5"><span>{n} {l}</span><input disabled={dis} inputMode="numeric" className="field !w-40 max-md:!w-full text-right" value={v ? N(+v) : ''} onChange={e => set(e.target.value.replace(/\D/g, ''))} /></Row>;
  const submit = async () => { if (gap !== 0) return toast('Tổng bàn giao (7 + 8) phải bằng tiền thực tế trong két', true); if (await ask(`Bàn giao ca cho ${to}?`, { title: 'Xác nhận bàn giao', ok: 'Bàn giao' })) { setFin(f => ({ ...f, shifts: [{ id: uid(), no: `Ca #${f.shifts.length + 1}`, opened: OPENED, closed: new Date().toLocaleString('vi-VN'), from: db.account.ho_va_ten || STAFF[0], to, opening: OPENING, thuCash: cash('thu'), thuBank: bank('thu'), chiCash: cash('chi'), chiBank: bank('chi'), real: +real || 0, next: +next || 0, mgr: +mgr || 0, note, status: 'Chờ nhận ca', logs: [{ at: new Date().toLocaleString('vi-VN'), by: db.account.ho_va_ten || STAFF[0], act: 'Tạo bàn giao ca', detail: `Bàn giao cho ${to}: ca sau ${N(+next || 0)}đ, quản lý ${N(+mgr || 0)}đ; thực tế trong két ${N(+real || 0)}đ${note.trim() ? ` — ${note.trim()}` : ''}` }, ...(diff !== 0 ? [{ at: new Date().toLocaleString('vi-VN'), by: 'Hệ thống', act: 'Phát hiện chênh lệch', detail: `Dự kiến ${N(now)}đ, thực tế ${N(+real || 0)}đ: ${diff > 0 ? 'thiếu' : 'thừa'} ${N(Math.abs(diff))}đ` }] : [])] }, ...f.shifts] })); setDone(true); toast('Đã bàn giao ca — xem tại Quản lý bàn giao ca'); } };
  return <><div className="grid grid-cols-2 max-md:!grid-cols-1 gap-5 items-start">
    <Card className="p-6 max-md:p-4 text-sm"><h3 className="font-semibold text-ink mb-3">Bàn giao tiền mặt (VND)</h3>
      <L n="1." l="Đầu ca" v={OPENING} /><L n="2." l="Tổng thu" v={thu} blue /><L sub n="2.1 " l="Tiền mặt" v={cash('thu')} blue /><L sub n="2.2 " l="Chuyển khoản" v={bank('thu')} blue />
      <L n="3." l="Tổng chi" v={chi} blue /><L sub n="3.1 " l="Tiền mặt" v={cash('chi')} blue /><L sub n="3.2 " l="Chuyển khoản" v={bank('chi')} blue />
      <div className="my-1"><L big n="4." l="Số tiền hiện tại" v={now} /></div><L n="5." l="Chênh lệch với két" v={diff} />
      <In n="6." l="Thực tế trong két" v={real} set={setReal} dis={done} /><In n="7." l="Bàn giao cho ca sau" v={next} set={setNext} dis={done} /><In n="8." l="Bàn giao cho quản lý" v={mgr} set={setMgr} dis={done} />
      {gap !== 0 && <p className="text-right text-amber-700 mt-2">Tổng bàn giao (7 + 8) đang khác tiền thực tế trong két: chênh {N(Math.abs(gap))} đ</p>}
      <p className="text-xs text-slate-400 mt-5">* Chú thích: 2 = 2.1 + 2.2 · 3 = 3.1 + 3.2 · 4 = 1 + 2.1 − 3.1 · 5 = 4 − 6 · 6 = 7 + 8</p></Card>
    <Card className="p-6 max-md:p-4">
      <label className="block mb-4"><span className="block font-semibold text-ink mb-1.5">Người nhận</span><select className="field" disabled={done} value={to} onChange={e => setTo(e.target.value)}>{staff.map(s => <option key={s}>{s}</option>)}</select></label>
      {kt && <div className="mb-4 rounded-xl border bg-slate-50/60 p-4 space-y-3"><div className="font-semibold text-ink">Kết toán quỹ cho quản lý</div>
        <Row cls="text-sm"><span>Số tiền kết toán (toàn bộ quỹ)</span><b className="text-brand-dark">{N(balance)} đ</b></Row>
        <label className="block"><span className="block text-sm mb-1">Quản lý nhận <span className="text-slate-400">(sẽ xác nhận ở tài khoản của mình)</span></span><select className="field" value={mTo} onChange={e => setMTo(e.target.value)}><option value="">— Chọn quản lý —</option>{staff.map(x => <option key={x}>{x}</option>)}</select></label>
        {waiting ? <p className="text-sm text-amber-700">Đang chờ {waiting.to} xác nhận khoản {N(waiting.amount)}đ — chưa thể gửi yêu cầu mới.</p> : <Btn disabled={balance <= 0} onClick={settle}>Gửi yêu cầu kết toán</Btn>}</div>}
      <label className="block mb-4"><span className="block font-semibold text-ink mb-1.5">Ghi chú</span><textarea rows={3} className="field" disabled={done} placeholder="Ghi chú bàn giao ca..." value={note} onChange={e => setNote(e.target.value)} /></label>
      <div className="flex gap-2 max-md:flex-col"><Btn className="max-md:w-full" disabled={done} onClick={submit}><Handshake className="w-4 h-4 mr-2 inline" />{done ? 'Đã bàn giao' : 'Bàn giao'}</Btn><Btn kind="ghost" className="max-md:w-full" onClick={() => setKt(!kt)}>Kết toán</Btn></div></Card></div>
    <div className="mt-5 grid grid-cols-[3fr_2fr] max-lg:!grid-cols-1 gap-5 items-start">
      <Card className="p-6 max-md:p-4 text-sm"><div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-ink">Thu / Chi trong ca</h3><span className="text-slate-500">{PAY.length} giao dịch</span></div>
        <div className="overflow-x-auto"><table className="w-full"><thead><tr className="text-left text-xs text-slate-500 border-b"><th className="py-2 pr-3">Thời gian</th><th className="pr-3">Loại</th><th className="pr-3">Nội dung</th><th className="pr-3">Phòng / Đối tượng</th><th className="pr-3">Hình thức</th><th className="text-right">Số tiền</th></tr></thead>
          <tbody>{PAY.map(x => <tr key={x.no} className="border-b last:border-0 align-top"><td className="py-2.5 pr-3 whitespace-nowrap text-slate-500">{x.time}</td><td className="pr-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${x.type === 'thu' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>{x.type === 'thu' ? 'Thu' : 'Chi'}</span></td>
            <td className="pr-3"><div className="text-ink">{x.text}</div><div className="text-[11px] text-slate-400">{x.no}</div></td><td className="pr-3">{x.room !== '—' ? `P.${x.room} · ` : ''}{x.guest}</td><td className="pr-3 whitespace-nowrap">{x.method}</td>
            <td className={`text-right font-semibold whitespace-nowrap ${x.type === 'thu' ? 'text-emerald-700' : 'text-red-600'}`}>{x.type === 'thu' ? '+' : '−'}{N(x.amount)}</td></tr>)}</tbody></table></div>
        <div className="mt-3 pt-3 border-t grid grid-cols-3 max-md:grid-cols-1 gap-3 text-sm"><div><div className="text-xs text-slate-500">Tổng thu</div><b className="text-emerald-700">{N(thu)}</b><div className="text-[11px] text-slate-400">Tiền mặt {N(cash('thu'))} · CK {N(bank('thu'))}</div></div>
          <div><div className="text-xs text-slate-500">Tổng chi</div><b className="text-red-600">{N(chi)}</b><div className="text-[11px] text-slate-400">Tiền mặt {N(cash('chi'))} · CK {N(bank('chi'))}</div></div><div><div className="text-xs text-slate-500">Chênh (thu − chi)</div><b className="text-ink">{N(thu - chi)}</b><div className="text-[11px] text-slate-400">Tiền mặt trong ca: {N(cash('thu') - cash('chi'))}</div></div></div></Card>
      <Card className="p-6 max-md:p-4 text-sm"><div className="flex items-center justify-between mb-1"><h3 className="font-semibold text-ink">Các việc cần làm của bạn trong ca</h3><span className="text-slate-500">{doneN}/{todo.length}</span></div>
        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mb-3"><div className="h-full bg-brand-dark transition-all" style={{ width: `${doneN / todo.length * 100}%` }} /></div>
        <ul className="space-y-1">{todo.map(([t, ok, sub]) => <li key={t} className="flex items-start gap-3 py-2">{ok ? <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" /> : <Circle className="w-5 h-5 shrink-0 text-slate-300" />}<div className="min-w-0"><div className={ok ? 'text-slate-500 line-through' : 'text-ink font-medium'}>{t}</div><div className={`text-xs ${ok ? 'text-slate-400' : 'text-amber-700'}`}>{sub}{!ok && waitReq > 0 && t.startsWith('Xử lý') && <> · <Link to="/pms/duyet-yeu-cau" className="underline">Xem</Link></>}</div></div></li>)}</ul></Card></div>
    <Card className="mt-5 p-6 max-md:p-4 text-sm"><div className="flex items-center justify-between mb-3"><h3 className="font-semibold text-ink">Quỹ chờ kết toán{waiting && <span className="ml-2 text-xs font-normal text-amber-700">· chờ {waiting.to} xác nhận {N(waiting.amount)}đ</span>}</h3><span className="text-slate-500">Số dư: <b className="text-brand-dark text-base">{N(balance)} đ</b></span></div>
      <div className="overflow-x-auto"><table className="w-full"><thead><tr className="text-left text-xs text-slate-500 border-b"><th className="py-2 pr-3">Thời gian</th><th className="pr-3">Nội dung</th><th className="pr-3">Người thực hiện</th><th className="pr-3 text-right">Biến động</th><th className="text-right">Số dư</th></tr></thead>
        <tbody>{[...led].reverse().map((r, i) => <tr key={i} className="border-b last:border-0"><td className="py-2.5 pr-3 whitespace-nowrap">{r.at}</td><td className="pr-3">{r.text}</td><td className="pr-3">{r.by}</td><td className={`pr-3 text-right font-medium ${r.d < 0 ? 'text-red-600' : 'text-emerald-700'}`}>{r.d < 0 ? '−' : '+'}{N(Math.abs(r.d))}</td><td className="text-right font-semibold">{N(r.bal)}</td></tr>)}{!led.length && <tr><td colSpan={5} className="py-3 text-slate-400">Chưa có dòng tiền.</td></tr>}</tbody></table></div></Card></>;
}

function Payments() {
  const [who, setWho] = useState(''), [meth, setMeth] = useState(''), [open, setOpen] = useState({ thu: true, chi: true }), rows = PAY.filter(p => (!who || (p.by || '—') === who) && (!meth || p.method === meth)), by = [...new Set(PAY.map(p => p.by || '—'))], methods = [...new Set(PAY.map(p => p.method))];
  const t = k => sum(rows, p => p.type === k), net = l => sum(l, p => p.type === 'thu') - sum(l, p => p.type === 'chi');
  const Sec = ({ k, title }) => { const l = rows.filter(p => p.type === k); return <Card className="mb-5 overflow-hidden"><button type="button" className="w-full flex items-center gap-2 px-5 py-4 text-left" onClick={() => setOpen({ ...open, [k]: !open[k] })}>
    {open[k] ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}<b>{title}</b><span className="text-slate-500 text-sm ml-2">Tổng: {N(t(k))} VND</span><span className="ml-auto text-sm text-slate-400">{l.length} giao dịch</span></button>
    {open[k] && <div className="md:hidden border-t divide-y">{l.map((p, i) => <div key={i} className="px-4 py-3 text-sm"><div className="flex items-start justify-between gap-3"><b className="text-ink break-all">{p.no}</b><b className={`whitespace-nowrap ${k === 'thu' ? 'text-emerald-700' : 'text-red-700'}`}>{N(p.amount)} VND</b></div>
      <div className="mt-1 text-slate-600 break-words">{p.room !== '—' ? `Phòng ${p.room} · ` : ''}{p.guest}</div><div className="text-slate-500 break-words">{p.text}</div>
      <div className="mt-2 flex items-center justify-between gap-2"><span className="px-2 py-0.5 rounded text-xs bg-brand/10 text-brand-dark">{p.method}</span><span className="text-xs text-slate-400">{p.time}</span></div></div>)}{!l.length && <p className="text-center text-slate-400 py-6">Không có giao dịch</p>}</div>}
    {open[k] && <div className="overflow-x-auto max-md:hidden"><table className="w-full text-sm"><thead><tr className="border-t border-b text-xs text-slate-500">{['#Phiếu', 'Tên phòng', 'Tên khách', '#Thanh toán', 'Nội dung', 'Số tiền', 'Hình thức TT', 'Thời gian'].map((h, i) => <th key={h} className={`px-5 py-2.5 font-semibold ${i === 5 ? 'text-right' : 'text-left'}`}>{h}</th>)}</tr></thead>
      <tbody>{l.map((p, i) => <tr key={i} className="border-b last:border-0"><td className="px-5 py-3">{p.no}</td><td className="px-5 font-semibold">{p.room}</td><td className="px-5">{p.guest}</td><td className="px-5 text-xs text-slate-400">{p.pid}</td><td className="px-5 max-w-[360px] truncate" title={p.text}>{p.text}</td>
        <td className={`px-5 text-right font-semibold whitespace-nowrap ${k === 'thu' ? 'text-emerald-700' : 'text-red-700'}`}>{N(p.amount)} VND</td><td className="px-5"><span className="px-2 py-0.5 rounded text-xs bg-brand/10 text-brand-dark whitespace-nowrap">{p.method}</span></td><td className="px-5 text-xs text-slate-400 whitespace-nowrap">{p.time}</td></tr>)}
        {!l.length && <tr><td colSpan={8} className="text-center text-slate-400 py-8">Không có giao dịch</td></tr>}</tbody></table></div>}</Card>; };
  const Sm = ({ title, rows: r }) => <Card className="p-5"><h3 className="font-semibold text-ink mb-3">{title}</h3>{r.map(([a, ...v], i) => <div key={i} className={`flex justify-between gap-4 py-2 text-sm border-b last:border-0 ${i === r.length - 1 ? 'font-semibold' : ''}`}><span className="flex-1">{a}</span>{v.map((x, j) => <span key={j} className={`text-right w-24 ${v.length === 3 ? ['text-emerald-700', 'text-red-700', ''][j] : ''}`}>{x}</span>)}</div>)}</Card>;
  const people = by.map(w => { const l = rows.filter(p => (p.by || '—') === w); return [w, N(sum(l, p => p.type === 'thu')), N(sum(l, p => p.type === 'chi')), N(net(l))]; }), tot = ['Tổng', N(t('thu')), N(t('chi')), N(net(rows))];
  return <><Card className="px-5 py-4 mb-5 flex items-center gap-3 max-md:flex-col max-md:items-stretch max-md:gap-2 max-md:px-4"><b className="mr-auto">Ca #2</b>
    <select className="field !w-48 max-md:!w-full" value={who} onChange={e => setWho(e.target.value)}><option value="">Nhân viên: Tất cả</option>{by.map(w => <option key={w} value={w}>Nhân viên: {w}</option>)}</select>
    <select className="field !w-52 max-md:!w-full" value={meth} onChange={e => setMeth(e.target.value)}><option value="">Hình thức TT: Tất cả</option>{methods.map(m => <option key={m} value={m}>Hình thức TT: {m}</option>)}</select><select disabled className="field !w-36 max-md:!w-full"><option>Phân hệ: PMS</option></select></Card>
    <div className="grid grid-cols-3 max-md:!grid-cols-1 gap-5 mb-5"><Sm title="Theo người thu" rows={[...people, tot]} />
      <Sm title="Theo phương thức" rows={[...methods.map(m => [m, N(net(rows.filter(p => p.method === m)))]), ['Tổng', N(net(rows))]]} /><Sm title="Theo tiền tệ" rows={[['VND', N(net(rows))], ['Tổng', N(net(rows))]]} /></div>
    <Sec k="thu" title="Khoản thu" /><Sec k="chi" title="Khoản chi" /></>;
}

// Ca được bàn giao: người nhận xác nhận đã nhận tiền + việc, rồi mới chuyển sang kế toán đối soát
function Incoming() {
  const { db } = useDB(), [fin, setFin] = useFin(), me = db.account.ho_va_ten || '', [who, setWho] = useState('Tất cả'), [open, setOpen] = useState(null), [cnt, setCnt] = useState(''), [note, setNote] = useState('');
  const list = fin.shifts.filter(s => who === 'Tất cả' || s.to === who).sort((a, b) => (a.status === 'Chờ nhận ca' ? 0 : 1) - (b.status === 'Chờ nhận ca' ? 0 : 1)), names = [...new Set(fin.shifts.map(s => s.to))];
  const start = s => { setOpen(s.id); setCnt(String(s.next)); setNote(''); };
  const accept = s => { if ((+cnt || 0) !== s.next && !note.trim()) return toast('Số tiền nhận khác số bàn giao: nhập lý do', true);
    setFin(x => ({ ...x, shifts: x.shifts.map(y => y.id === s.id ? { ...y, status: 'Chờ đối soát', recv: { by: s.to, at: new Date().toLocaleString('vi-VN'), counted: +cnt || 0, note: note.trim() }, logs: [...(y.logs || []), { at: new Date().toLocaleString('vi-VN'), by: s.to, act: 'Nhận ca', detail: `Thực nhận ${N(+cnt || 0)}đ${(+cnt || 0) !== s.next ? ` (lệch so với bàn giao ${N(s.next)}đ)` : ''}${note.trim() ? ` — ${note.trim()}` : ''}` }] } : y) })); setOpen(null); toast(`Đã nhận ${s.no}`); };
  return <><div className="flex items-center gap-3 mb-4 max-md:flex-col max-md:items-stretch"><select className="field !w-60 max-md:!w-full" value={who} onChange={e => setWho(e.target.value)}><option>Tất cả</option>{names.map(n => <option key={n} value={n}>{n === me ? n + ' (tôi)' : n}</option>)}</select><span className="text-sm text-slate-500">{list.filter(s => s.status === 'Chờ nhận ca').length} ca đang chờ nhận</span></div>
    <div className="space-y-4">{list.map(s => { const wait = s.status === 'Chờ nhận ca', o = open === s.id;
      return <Card key={s.id} className="p-5 max-md:p-4"><div className="flex items-start justify-between gap-3 max-md:flex-wrap"><div><div className="font-semibold text-ink">{s.no} · {s.from} → {s.to}</div><div className="text-xs text-slate-500 mt-0.5">{s.opened} → {s.closed}</div></div>
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${wait ? 'bg-blue-50 text-blue-700' : s.status === 'Đã đối soát' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{s.status}</span></div>
        <div className="mt-3 grid grid-cols-3 max-md:!grid-cols-1 gap-3 text-sm"><div><div className="text-xs text-slate-500">Tiền bàn giao cho ca sau</div><b>{N(s.next)}đ</b></div><div><div className="text-xs text-slate-500">Tiền trong két khi giao</div><b>{N(s.real)}đ</b></div><div><div className="text-xs text-slate-500">Tiền nhận thực tế</div><b>{s.recv ? N(s.recv.counted) + 'đ' : '—'}</b></div></div>
        {s.note && <p className="mt-2 text-sm text-slate-600"><b className="text-ink">Ghi chú: </b>{s.note}</p>}
        <details className="mt-3"><summary className="cursor-pointer text-sm text-slate-600 hover:text-ink">Nhật ký thao tác ({(s.logs || []).length})</summary><div className="mt-3"><ShiftLogs logs={s.logs} /></div></details>
        {wait && !o && <div className="mt-4"><Btn onClick={() => start(s)}><Handshake className="w-4 h-4 mr-2 inline" />Nhận ca</Btn></div>}
        {wait && o && <div className="mt-4 rounded-xl border p-4 space-y-3"><label className="block"><span className="block text-sm text-slate-600 mb-1">Số tiền thực nhận (VND)</span><input inputMode="numeric" className="field" value={cnt ? N(+cnt) : ''} onChange={e => setCnt(e.target.value.replace(/D/g, ''))} /></label>
          {(+cnt || 0) !== s.next && <p className="text-sm text-red-600">Khác số bàn giao {N(s.next)}đ — cần ghi lý do.</p>}<label className="block"><span className="block text-sm text-slate-600 mb-1">Ghi chú nhận ca</span><textarea rows={2} className="field" value={note} onChange={e => setNote(e.target.value)} /></label>
          <div className="flex justify-end gap-2 max-md:[&>button]:flex-1"><Btn kind="ghost" onClick={() => setOpen(null)}>Huỷ</Btn><Btn onClick={() => accept(s)}>Xác nhận nhận ca</Btn></div></div>}</Card>; })}
      {!list.length && <p className="text-center text-slate-400 py-12">Chưa có ca nào được bàn giao.</p>}</div></>;
}

export default function Shift() {
  const [tab, setTab] = useState('h'), [fin] = useFin(), waiting = fin.shifts.filter(s => s.status === 'Chờ nhận ca').length;
  return <><div className="flex items-start justify-between max-md:flex-col"><div className="flex-1 max-md:w-full"><Underline items={[['h', 'Bàn giao'], ['i', `Ca được bàn giao${waiting ? ` (${waiting})` : ''}`], ['p', 'Thanh toán trong ca']]} value={tab} onChange={setTab} /></div>
    <div className="flex items-center gap-3 pt-1 pl-6 max-md:pl-0 max-md:pt-0 max-md:mb-4 max-md:w-full max-md:justify-between text-sm text-slate-600 shrink-0"><span><span className="max-md:hidden">Thời gian mở ca</span><span className="md:hidden">Mở ca</span>: {OPENED}</span>
      <button type="button" title="Lưu nháp" className="w-9 h-9 grid place-items-center rounded-lg border bg-white hover:bg-slate-50" onClick={() => toast('Đã lưu nháp ca')}><CloudUpload className="w-4 h-4" /></button>
      <button type="button" title="In" className="w-9 h-9 grid place-items-center rounded-lg border bg-white hover:bg-slate-50" onClick={() => window.print()}><Printer className="w-4 h-4" /></button></div></div>
    {tab === 'h' ? <Handover /> : tab === 'i' ? <Incoming /> : <Payments />}</>;
}
