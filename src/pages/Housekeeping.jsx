import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brush, Calendar, CalendarClock, ChevronDown, ChevronLeft, ChevronRight, ClipboardList, Droplets, LayoutGrid, MoreVertical, Plus, RefreshCw, Search, Sparkles, SprayCan, X } from 'lucide-react';
import { addDays, ymd } from '../store.jsx';
import { Btn, Card, Title, toast } from '../ui.jsx';
import { dmy, Modal } from './FinanceFunds.jsx';
import { BK0 } from './FrontDesk.jsx';
import { usePlan } from '../planStore.js';

// ponytail: dữ liệu phòng mẫu, chỉ nằm trong state của trang (PMS chưa có backend) — nối API buồng phòng khi có PMS
const T1 = 'Phòng Tiêu chuẩn', T2 = 'Phòng Deluxe', T3 = 'Superior King Room';
const ROOMS = [['101', T1, '1', 'Cần dọn'], ['102', T1, '1'], ['103', T1, '1'], ['201', T2, '2'], ['202', T2, '2', 'Cần dọn', 1]].map(([no, type, floor = '', st = 'Sạch', req = 0]) => ({ no, type, floor, st, req }));
const STAT = { 'Sạch': { dot: 'bg-emerald-500', card: 'border-l-emerald-500' }, 'Cần dọn': { dot: 'bg-red-500', card: 'border-l-red-500' }, 'Đang dọn': { dot: 'bg-amber-400', card: 'border-l-amber-400' }, 'Ngưng sử dụng': { dot: 'bg-slate-700', card: 'border-l-slate-500' } };
const CHIPS = [['all', 'Tất cả'], ['Cần dọn', 'Bẩn'], ['Đang dọn', 'Đang dọn'], ['Sạch', 'Sạch']], STAFF = ['Nhân viên buồng A', 'Nhân viên buồng B', 'Nhân viên buồng C'];
const flo = f => `Tầng${f ? ' ' + f : ''}`, Chip = ({ on, children, ...p }) => <button type="button" {...p} className={`px-3.5 py-1.5 rounded-full text-sm font-medium ${on ? 'bg-brand-dark text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{children}</button>;
const Act = ({ cls, I, children, ...p }) => <button type="button" {...p} className={`h-10 px-4 rounded-lg text-sm font-semibold inline-flex items-center gap-2 max-md:flex-col max-md:justify-center max-md:gap-1 max-md:h-auto max-md:py-2.5 max-md:px-1 max-md:text-xs max-md:leading-tight max-md:text-center disabled:opacity-80 disabled:cursor-not-allowed ${cls}`}><I className="w-4 h-4" />{children}</button>;

function Board({ rooms, setSt }) {
  const [sf, setSf] = useState('all'), [fl, setFl] = useState('all'), [q, setQ] = useState(''), [sel, setSel] = useState([]), [menu, setMenu] = useState(null);
  const floors = [...new Set(rooms.map(r => r.floor))].sort((a, b) => (a === '') - (b === '') || a.localeCompare(b));
    const view = rooms.filter(r => (sf === 'all' || r.st === sf) && (fl === 'all' || r.floor === fl) && (r.no + r.type).toLowerCase().includes(q.toLowerCase())), ids = view.map(r => r.no);
  const apply = (st, list = sel) => { setSt(list, st); setSel([]); setMenu(null); toast(`Đã cập nhật ${list.length} phòng: ${st}`); };
  return <>
    <div className="rounded-xl border border-slate-200 bg-white p-3 mb-4 flex items-center gap-x-2 gap-y-2 flex-wrap"><span className="text-xs font-semibold tracking-wide text-slate-500 mr-1 max-md:w-full shrink-0 whitespace-nowrap">TRẠNG THÁI:</span>{CHIPS.map(([k, l]) => <Chip key={k} on={sf === k} onClick={() => setSf(k)}>{l}</Chip>)}
        <Chip on={ids.length > 0 && ids.every(i => sel.includes(i))} onClick={() => setSel(ids.every(i => sel.includes(i)) ? [] : ids)}>Chọn tất cả</Chip>
        <label className="relative ml-auto order-last w-72 max-md:w-full max-md:basis-full max-md:order-last"><Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" /><input className="field !pl-10" placeholder="Tìm số phòng, loại phòng..." value={q} onChange={e => setQ(e.target.value)} /></label>
      <span className="text-xs font-semibold tracking-wide text-slate-500 mr-1 ml-4 max-md:ml-0 max-md:w-full shrink-0 whitespace-nowrap">VỊ TRÍ:</span><Chip on={fl === 'all'} onClick={() => setFl('all')}>Tất cả</Chip>{floors.map(f => <Chip key={f} on={fl === f} onClick={() => setFl(f)}>{flo(f)} ({rooms.filter(r => r.floor === f).length})</Chip>)}</div>
    <div className="flex items-center gap-3 mb-4 max-md:grid max-md:grid-cols-[repeat(3,minmax(0,1fr))] max-md:gap-2"><Act I={Droplets} cls="border border-slate-200 bg-white text-red-700 hover:bg-slate-50" disabled={!sel.length} onClick={() => apply('Cần dọn')}>Đánh dấu Bẩn</Act><Act I={SprayCan} cls="border border-slate-200 bg-white text-amber-700 hover:bg-slate-50" disabled={!sel.length} onClick={() => apply('Đang dọn')}>Bắt đầu dọn</Act><Act I={Sparkles} cls="border border-slate-200 bg-white text-emerald-700 hover:bg-slate-50" disabled={!sel.length} onClick={() => apply('Sạch')}>Đánh dấu Sạch</Act>
      {sel.length > 0 && <span className="text-sm text-slate-500 max-md:col-span-3">Đã chọn {sel.length} phòng · <button type="button" className="underline" onClick={() => setSel([])}>Bỏ chọn</button></span>}</div>
    <div className="grid grid-cols-5 gap-4">{view.map(r => <div key={r.no} role="button" tabIndex={0} onClick={() => setSel(sel.includes(r.no) ? sel.filter(x => x !== r.no) : [...sel, r.no])}
      className={`relative rounded-xl border border-slate-200 border-l-4 bg-white p-5 max-md:p-4 cursor-pointer hover:shadow-sm ${STAT[r.st].card} ${sel.includes(r.no) ? 'ring-2 ring-brand bg-brand/5' : ''}`}>
      <div className="flex items-start justify-between"><div className="min-w-0"><div className="text-xl font-bold text-ink">{r.no}</div><div className="text-sm text-slate-500 truncate">{r.type}</div></div>
        <div className="flex items-center gap-2">{r.req > 0 && <span className="w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold grid place-items-center">{r.req}</span>}
          <button type="button" title="Thao tác" className="text-slate-400 hover:text-ink max-md:w-8 max-md:h-8 max-md:-mr-2 max-md:-mt-1 max-md:grid max-md:place-items-center" onClick={e => { e.stopPropagation(); setMenu(menu === r.no ? null : r.no); }}><MoreVertical className="w-4 h-4" /></button></div></div>
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100 text-sm"><span className="inline-flex items-center gap-2 font-medium"><i className={`w-2.5 h-2.5 rounded-full ${STAT[r.st].dot}`} />{r.st}</span><span className="text-slate-400">{flo(r.floor)}</span></div>
      {menu === r.no && <><div className="fixed inset-0 z-30" onClick={e => { e.stopPropagation(); setMenu(null); }} /><div className="absolute right-3 top-10 z-40 w-44 rounded-lg border bg-white shadow-xl py-1 text-sm anim-drop" onClick={e => e.stopPropagation()}>
        {['Cần dọn', 'Đang dọn', 'Sạch', 'Ngưng sử dụng'].filter(s => s !== r.st).map(s => <button key={s} type="button" className="w-full text-left px-3 py-2 hover:bg-slate-50" onClick={() => apply(s, [r.no])}>{{ 'Cần dọn': 'Đánh dấu Bẩn', 'Đang dọn': 'Bắt đầu dọn', 'Sạch': 'Đánh dấu Sạch', 'Ngưng sử dụng': 'Ngưng sử dụng' }[s]}</button>)}</div></>}</div>)}
      {!view.length && <p className="col-span-5 max-md:col-span-2 text-center text-slate-400 py-14">Không có phòng phù hợp</p>}</div></>;
}

const TODAY = ymd(new Date()), at = (d, t) => new Date(`${d}T${t}`).getTime();
const TCOL = { 'Cần dọn': '#ef4444', 'Đang dọn': '#f59e0b', 'Sạch': '#10b981', 'Ngưng sử dụng': '#475569' };
// Kế hoạch dọn tự động theo đặt phòng (cùng nguồn với sơ đồ timeline): trả phòng → dọn trả phòng; đang ở → ngày ở thứ 2 bổ sung nước/khăn, ngày thứ 3 dọn đầy đủ, rồi lặp lại.
// Lễ tân/buồng chỉnh theo yêu cầu khách (không dọn, dọn đầy đủ mỗi ngày, ghi chú...) — lưu theo phòng + ngày, ghi đè gợi ý.
// ponytail: chu kỳ cố định 2 bước + giờ dọn mặc định (10:00); đưa vào Cấu hình khi cần theo từng hạng phòng/khách sạn
const KINDS = ['Dọn trả phòng', 'Dọn đầy đủ', 'Bổ sung nước, khăn', 'Không dọn'], KCOL = { 'Dọn trả phòng': '#f97316', 'Dọn đầy đủ': '#2563eb', 'Bổ sung nước, khăn': '#0ea5e9', 'Không dọn': '#94a3b8' }, CYCLE = [KINDS[2], KINDS[1]];
const mins = t => +t.slice(0, 2) * 60 + +t.slice(3), hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, dd = (x, y) => Math.round((Date.parse(y) - Date.parse(x)) / 864e5);
const lab = s => s === 'Cần dọn' ? 'Bẩn' : s, pill = s => s === 'Sạch' ? 'bg-emerald-50 text-emerald-700' : s === 'Cần dọn' ? 'bg-red-50 text-red-600' : s === 'Đang dọn' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600';
const planOf = (room, d, ov) => {
  const b = BK0.find(x => x.room === room && x.st !== 'No-show' && x.arrD < d && d <= x.depD), o = ov[`${room}|${d}`] || {}; let auto = null, from = '10:00', to = '11:00', hint = '';
  if (b) { const n = dd(b.arrD, b.depD), k = dd(b.arrD, d);
    if (d === b.depD) { auto = KINDS[0]; from = b.depT; const nx = BK0.find(x => x.room === room && x.st !== 'No-show' && x.arrD === d); to = hm(Math.max(mins(from) + 30, Math.min(mins(from) + 90, nx ? mins(nx.arrT) : 1440))); hint = `${b.guest} trả phòng ${b.depT}${nx ? ` · khách mới nhận ${nx.arrT}` : ''}`; }
    else { auto = CYCLE[(k - 1) % 2]; to = hm(mins(from) + (auto === CYCLE[0] ? 30 : 60)); hint = `${b.guest} · đang ở ngày thứ ${k + 1} (${n} đêm)`; } }
  const kind = o.kind || auto; return { room, d, b, auto, kind, hint, from: o.from || from, to: o.to || to, note: o.note || '' }; };

function HkTimeline({ rooms, setSt, staff, setStaff, ov, setOv }) {
  const [d, setD] = useState(TODAY), [view, setView] = useState('day'), [gb, setGb] = useState('floor'), [shut, setShut] = useState({}), [q, setQ] = useState('');
  const [tasks, setTasks] = useState([]), [edit, setEdit] = useState(null), [drag, setDrag] = useState(null), [rng, setRng] = useState(null), skip = useRef(false), [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(id); }, []);
  const a = new Date(d + 'T00:00'), n = view === 'week' ? 7 : 24, s0 = a, e0 = new Date(s0.getTime() + (view === 'week' ? 7 : 1) * 864e5), span = e0 - s0, pct = t => (t - s0) / span * 100;
  const grid = { backgroundImage: `repeating-linear-gradient(to right, #e5e7eb 0, #e5e7eb 1px, transparent 1px, transparent calc(100% / ${n}))` };
  const ix = e => { const rc = e.currentTarget.getBoundingClientRect(); return Math.max(0, Math.min(n - 1, Math.floor((e.clientX - rc.left) / rc.width * n))); };
  const step = k => setD(addDays(d, k * (view === 'week' ? 7 : 1)));
  const RM = rooms.filter(r => (r.no + r.type).toLowerCase().includes(q.toLowerCase()));
  const groups = gb === 'floor' ? [...new Set(RM.map(r => r.floor))].sort((x, y) => x.localeCompare(y)) : ['Cần dọn', 'Đang dọn', 'Sạch', 'Ngưng sử dụng'].filter(s => RM.some(r => r.st === s));
  const gl = z => gb === 'floor' ? flo(z) : z;
  const head = i => {
    if (view === 'day') return String(i).padStart(2, '0');
    const x = new Date(s0.getTime() + i * 864e5);
    return <span className="whitespace-nowrap">{['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][x.getDay()]} <span className="font-normal text-slate-500">{String(x.getDate()).padStart(2, '0')}/{String(x.getMonth() + 1).padStart(2, '0')}</span></span>;
  };
  const ti = view === 'day' ? -1 : Math.floor((new Date(TODAY + 'T00:00') - s0) / 864e5), hl = i => { if (i === ti) return ' bg-brand/15 !text-brand-dark'; if (view === 'day') return ''; const x = new Date(s0.getTime() + i * 864e5); return x.getDay() % 6 === 0 ? ' bg-slate-100/80' : ''; }, // tô cột hôm nay + cuối tuần như Sơ đồ phòng
    lw = window.matchMedia('(max-width:767px)').matches ? 96 : 112, colW = view === 'day' ? (lw > 96 ? 0 : 40) : (lw > 96 ? 140 : 118);
  const auto = Array.from({ length: view === 'week' ? 7 : 1 }, (_, i) => addDays(d, i)).flatMap(x => rooms.map(r => planOf(r.no, x, ov))).filter(p => p.kind).map(p => ({ id: `a|${p.room}|${p.d}`, auto: true, st: 'Cần dọn', staff: staff[p.room] || '', ...p })), all = [...tasks, ...auto];
  // kéo chuột qua các ngày (chế độ Tuần) trên một phòng → chỉnh cách dọn cho cả khoảng ngày
  useEffect(() => { if (!drag) return; const up = () => { if (drag.a !== drag.b) { skip.current = true; const [i, j] = [Math.min(drag.a, drag.b), Math.max(drag.a, drag.b)], H = h => `${String(h).padStart(2, '0')}:00`; if (view === 'day') setEdit({ room: drag.room, d, from: H(i), to: j >= 23 ? '23:59' : H(j + 1), st: rooms.find(x => x.no === drag.room)?.st || 'Cần dọn', kind: KINDS[1], staff: staff[drag.room] || STAFF[0], note: '' }); else setRng({ room: drag.room, from: addDays(d, i), to: addDays(d, j), kind: KINDS[3], note: '' }); } setDrag(null); }; window.addEventListener('mouseup', up); return () => window.removeEventListener('mouseup', up); }, [drag, d, view]);
  const rngDays = rng ? Array.from({ length: dd(rng.from, rng.to) + 1 }, (_, i) => addDays(rng.from, i)).filter(x => planOf(rng.room, x, ov).auto) : [];
  const applyRng = reset => { setOv(o => { const n = { ...o }; rngDays.forEach(x => { if (reset) delete n[`${rng.room}|${x}`]; else n[`${rng.room}|${x}`] = { kind: rng.kind, note: rng.note }; }); return n; }); toast(reset ? `Đã về gợi ý hệ thống cho ${rngDays.length} ngày` : `Đã áp dụng “${rng.kind}” cho ${rngDays.length} ngày`); setRng(null); };
  const saveTask = t => {
    if (t.auto) { setOv(o => ({ ...o, [`${t.room}|${t.d}`]: { kind: t.kind, from: t.from, to: t.to, note: t.note } })); if (t.staff) setStaff(s => ({ ...s, [t.room]: t.staff })); setEdit(null); return toast('Đã cập nhật cách dọn phòng ' + t.room); }
    setTasks(list => t.id ? list.map(x => x.id === t.id ? t : x) : [...list, { ...t, id: 't' + Date.now() }]);
    setSt([t.room], t.st);
    if (t.staff) setStaff(s => ({ ...s, [t.room]: t.staff }));
    setEdit(null);
    toast(t.id ? 'Đã cập nhật lịch dọn phòng' : 'Đã thêm lịch dọn phòng');
  };
  return <Card className="overflow-hidden select-none">
    <div className="flex items-center gap-2.5 px-4 py-3 max-md:flex-wrap">
      <div className="inline-flex items-center rounded-lg border bg-white h-9 p-0.5 shrink-0 max-md:w-full">
        <button type="button" title="Trước" className="w-7 h-full grid place-items-center rounded-md hover:bg-slate-100 text-slate-600" onClick={() => step(-1)}><ChevronLeft className="w-4 h-4" /></button>
        <label className="relative flex items-center justify-between gap-2 px-2.5 h-full rounded-md hover:bg-slate-50 cursor-pointer text-sm font-medium text-ink max-md:flex-1">
          <span className="whitespace-nowrap">{dmy(d)}</span><Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <input type="date" className="absolute inset-0 opacity-0 cursor-pointer" value={d} onClick={e => e.currentTarget.showPicker?.()} onChange={e => e.target.value && setD(e.target.value)} />
        </label>
        <button type="button" title="Sau" className="w-7 h-full grid place-items-center rounded-md hover:bg-slate-100 text-slate-600" onClick={() => step(1)}><ChevronRight className="w-4 h-4" /></button>
      </div>
      <div className="inline-flex shrink-0 whitespace-nowrap h-9 bg-slate-100 rounded-lg p-0.5 max-md:basis-full max-md:[&>button]:flex-1">{[['day', 'Ngày'], ['week', 'Tuần']].map(([k, l]) => <button key={k} type="button" onClick={() => { setView(k); setD(TODAY); }} className={`px-3 rounded-md text-sm ${view === k ? 'bg-ink text-white font-semibold' : 'text-slate-600'}`}>{l}</button>)}</div>
      <div className="inline-flex shrink-0 whitespace-nowrap h-9 bg-slate-100 rounded-lg p-0.5 max-md:basis-full max-md:[&>button]:flex-1">{[['floor', 'Theo tầng'], ['st', 'Theo trạng thái']].map(([k, l]) => <button key={k} type="button" onClick={() => setGb(k)} className={`px-3 rounded-md text-sm ${gb === k ? 'bg-ink text-white font-semibold' : 'text-slate-600'}`}>{l}</button>)}</div>
      <label className="relative ml-auto w-56 max-md:w-full"><Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" /><input className="field !pl-9 !h-9 !py-0" placeholder="Tìm phòng..." value={q} onChange={e => setQ(e.target.value)} /></label>
      <Btn className="!h-9 !py-0 shrink-0" onClick={() => setEdit({ room: rooms[0]?.no || '101', d, from: '09:00', to: '10:30', st: 'Cần dọn', kind: KINDS[1], staff: STAFF[0], note: '' })}><Plus className="w-4 h-4 mr-1 inline" />Thêm lịch dọn</Btn>
    </div>
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 pb-3 text-xs text-slate-600"><b className="text-slate-500">CÁCH DỌN:</b>{KINDS.map(k => <span key={k} className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-full" style={{ background: KCOL[k] }} />{k}</span>)}</div>
    <div className="overflow-x-auto"><div className="relative" style={{ minWidth: colW ? lw + n * colW : 0 }}>
      <div className="flex border-y bg-slate-50/60 text-xs font-semibold text-slate-600"><div className="w-[112px] max-md:!w-[96px] shrink-0 px-4 h-7 flex items-center sticky left-0 z-20 bg-slate-50">THỜI GIAN</div><div className="flex-1 relative flex">{Array.from({ length: n }, (_, i) => <div key={i} className={`relative flex-1 h-7 grid place-items-center border-l${hl(i)}`}>{head(i)}</div>)}</div></div>
      {!groups.length && <p className="py-10 text-center text-slate-400">Không có phòng phù hợp</p>}
      {groups.map(z => {
        const rs = RM.filter(r => (gb === 'floor' ? r.floor : r.st) === z);
        return <div key={z}><button type="button" className="w-full flex items-center gap-2 px-4 py-1 bg-slate-100 text-sm font-semibold text-ink text-left" onClick={() => setShut({ ...shut, [z]: !shut[z] })}><span className="sticky left-4 inline-flex items-center gap-2 relative z-20 bg-slate-100 pr-1">{gl(z)} <span className="font-normal text-slate-500">· {rs.length} phòng</span>{shut[z] ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}</span></button>
          {!shut[z] && rs.map(r => <div key={r.no} className="flex border-b"><div className="w-[112px] max-md:!w-[96px] shrink-0 px-4 h-7 flex items-center justify-between gap-1 text-xs font-medium sticky left-0 z-10 bg-white"><span>{r.no}</span>{r.st === 'Cần dọn' && <span title="Phòng bẩn" className="text-black"><Brush className="w-3.5 h-3.5" /></span>}</div>
            <div className="flex-1 relative cursor-crosshair" style={grid} onMouseDown={e => { if (e.target.closest('[data-tk]')) return; const i = ix(e); setDrag({ room: r.no, a: i, b: i }); }} onMouseMove={e => drag?.room === r.no && setDrag({ ...drag, b: ix(e) })} onClick={e => { if (skip.current) { skip.current = false; return; } if (e.target.closest('[data-tk]')) return; const rc = e.currentTarget.getBoundingClientRect(), idx = Math.floor((e.clientX - rc.left) / rc.width * n); const td = view === 'week' ? addDays(d, idx) : d, h = view === 'week' ? 9 : idx; setEdit({ room: r.no, d: td, from: `${String(h).padStart(2, '0')}:00`, to: `${String(Math.min(23, h + 1)).padStart(2, '0')}:30`, st: r.st, kind: KINDS[1], staff: staff[r.no] || STAFF[0], note: '' }); }}>
              {drag?.room === r.no && <div className="absolute top-[3px] bottom-[3px] rounded-full border pointer-events-none flex items-center justify-center overflow-hidden whitespace-nowrap text-xs font-semibold text-blue-800 bg-blue-100/80 border-blue-300" style={{ left: `${Math.min(drag.a, drag.b) / n * 100}%`, width: `${(Math.abs(drag.a - drag.b) + 1) / n * 100}%` }}>{view === 'day' ? `${String(Math.min(drag.a, drag.b)).padStart(2, '0')}:00 – ${String(Math.max(drag.a, drag.b) + 1).padStart(2, '0')}:00` : `${Math.abs(drag.a - drag.b) + 1} ngày`}</div>}
              {all.filter(t => t.room === r.no).map(t => {
                const f = Math.max(at(t.d, t.from), s0), tt = Math.min(at(t.d, t.to), e0); if (!(tt > f)) return null;
                return <div key={t.id} data-tk onClick={() => setEdit(t)} className="absolute top-[3px] bottom-[3px] rounded-full px-2.5 flex items-center gap-1.5 text-[11px] text-white font-medium whitespace-nowrap overflow-hidden cursor-pointer hover:opacity-90" style={{ left: `${pct(f)}%`, width: `${Math.max(pct(tt) - pct(f), 4)}%`, background: t.kind ? KCOL[t.kind] : TCOL[t.st] }}>
                  <span className="truncate">{t.kind || lab(t.st)} · {t.staff || 'Chưa phân công'} · {t.from}–{t.to}{t.note ? ` · ${t.note}` : ''}</span>
                </div>;
              })}
            </div></div>)}
        </div>;
      })}
      {now >= s0 && now < e0 && <div className="absolute top-0 bottom-0 z-10 pointer-events-none w-0 border-l-2 border-dashed border-red-500" style={{ left: `calc(${lw}px + (100% - ${lw}px) * ${(now - s0) / span})` }}><span className="absolute top-0 -left-[5px] w-2.5 h-2.5 rounded-full bg-red-500" /><span className="absolute top-[30px] left-1.5 px-1.5 py-0.5 rounded bg-red-500 text-white text-[10px] font-bold leading-none whitespace-nowrap shadow">{new Date(now).toTimeString().slice(0, 5)}</span></div>}
    </div></div>
    {rng && <Modal title={`Cách dọn phòng ${rng.room}: ${dmy(rng.from)} → ${dmy(rng.to)}`} w={460} onClose={() => setRng(null)}>
      <div className="space-y-3 text-sm"><p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">Áp dụng cho {rngDays.length} ngày có khách ở trong khoảng đã chọn (ngày phòng trống được bỏ qua).</p>
        <label className="block"><span className="lbl">Cách dọn</span><select className="field" value={rng.kind} onChange={e => setRng({ ...rng, kind: e.target.value })}>{KINDS.map(k => <option key={k}>{k}</option>)}</select></label>
        <label className="block"><span className="lbl">Yêu cầu của khách / ghi chú</span><input className="field" placeholder="Vd: khách xin không làm phiền..." value={rng.note} onChange={e => setRng({ ...rng, note: e.target.value })} /></label></div>
      <div className="flex items-center gap-2 mt-5 pt-4 border-t"><button type="button" className="h-9 px-3.5 rounded-lg border text-sm font-medium hover:bg-slate-50" onClick={() => applyRng(true)}>Về gợi ý hệ thống</button><div className="flex-1" /><Btn kind="ghost" onClick={() => setRng(null)}>Huỷ</Btn><Btn disabled={!rngDays.length} onClick={() => applyRng(false)}>Áp dụng</Btn></div></Modal>}
    {edit && <Modal title={edit.id ? `Lịch dọn phòng ${edit.room}` : `Thêm lịch dọn phòng ${edit.room}`} w={460} onClose={() => setEdit(null)}>
      <div className="space-y-3 text-sm">
        {edit.hint && <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">{edit.hint}{edit.auto && edit.kind !== edit.auto ? <> · <b>Gợi ý hệ thống: {edit.auto}</b></> : null}</p>}
        <label className="block"><span className="lbl">Phòng</span><select className="field" disabled={edit.auto} value={edit.room} onChange={e => setEdit({ ...edit, room: e.target.value })}>{rooms.map(r => <option key={r.no}>{r.no}</option>)}</select></label>
        <div className="grid grid-cols-3 gap-2"><label className="block"><span className="lbl">Ngày</span><input type="date" className="field" disabled={edit.auto} value={edit.d} onChange={e => setEdit({ ...edit, d: e.target.value })} /></label>
          <label className="block"><span className="lbl">Từ</span><input type="time" className="field" value={edit.from} onChange={e => setEdit({ ...edit, from: e.target.value })} /></label>
          <label className="block"><span className="lbl">Đến</span><input type="time" className="field" value={edit.to} onChange={e => setEdit({ ...edit, to: e.target.value })} /></label></div>
        <div className="grid grid-cols-2 gap-2"><label className="block"><span className="lbl">Cách dọn</span><select className="field" value={edit.kind} onChange={e => setEdit({ ...edit, kind: e.target.value })}>{KINDS.map(k => <option key={k}>{k}</option>)}</select></label>
          <label className="block"><span className="lbl">Nhân viên</span><select className="field" value={edit.staff} onChange={e => setEdit({ ...edit, staff: e.target.value })}><option value="">— Chưa phân công —</option>{STAFF.map(s => <option key={s}>{s}</option>)}</select></label></div>
        <label className="block"><span className="lbl">Yêu cầu của khách / ghi chú</span><input className="field" placeholder="Vvd: khách dị ứng, xin thêm khăn, không làm phiền..." value={edit.note} onChange={e => setEdit({ ...edit, note: e.target.value })} /></label>
      </div>
      <div className="flex items-center gap-2 mt-5 pt-4 border-t">
        {edit.id && !edit.auto && <button type="button" className="h-9 px-3.5 rounded-lg border border-red-200 text-red-600 text-sm font-medium hover:bg-red-50" onClick={() => { setTasks(tasks.filter(x => x.id !== edit.id)); setEdit(null); toast('Đã xoá lịch dọn'); }}>Xoá</button>}
        <div className="flex-1" /><Btn kind="ghost" onClick={() => setEdit(null)}>Huỷ</Btn><Btn onClick={() => saveTask(edit)}>Lưu</Btn>
      </div>
    </Modal>}
  </Card>;
}

// Chi tiết dọn phòng theo ngày (mặc định ngày mai): buồng phòng biết từng phòng dọn thế nào, chỉnh theo yêu cầu khách
function Detail({ rooms, staff, setStaff, ov, setOv }) {
  const [d, setD] = useState(addDays(TODAY, 1)), P = rooms.map(r => ({ r, ...planOf(r.no, d, ov) })), set = (no, p) => setOv(o => ({ ...o, [`${no}|${d}`]: { ...o[`${no}|${d}`], ...p } }));
  const groups = [...KINDS.map(k => [k, P.filter(x => x.kind === k)]), ['Phòng trống — không cần dọn', P.filter(x => !x.kind)]];
  const kindSel = x => <select className="field !py-1.5 !text-sm" value={x.kind || ''} onChange={e => set(x.r.no, { kind: e.target.value })}>{!x.kind && <option value="">— Không có —</option>}{KINDS.map(k => <option key={k}>{k}</option>)}</select>;
  const free = usePlan() === 'free', staffSel = x => <select disabled={free} title={free ? 'Phân công buồng phòng từ gói Cơ bản' : undefined} className="field !py-1.5 !text-sm disabled:bg-slate-50" value={staff[x.r.no] ?? ''} onChange={e => setStaff({ ...staff, [x.r.no]: e.target.value })}><option value="">— Chưa phân công —</option>{STAFF.map(s => <option key={s}>{s}</option>)}</select>;
  const noteIn = x => <input className="w-full bg-transparent text-sm outline-none placeholder:italic placeholder:text-slate-300" placeholder="Yêu cầu của khách / ghi chú..." value={x.note} onChange={e => set(x.r.no, { note: e.target.value })} />;
  const who = x => x.b ? <div><div className="text-slate-700">{x.b.guest}</div><div className="text-xs text-slate-400">{x.hint.split(' · ').slice(1).join(' · ') || `trả phòng ${x.b.depT}`}</div></div> : '—', mod = x => x.auto && x.kind !== x.auto && <span className="ml-2 text-[11px] text-amber-600">Đã chỉnh theo yêu cầu (gợi ý: {x.auto})</span>;
  const nav = useNavigate();
  return <div className="space-y-6">
    {free && <p className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">Phân công nhân viên dọn phòng có từ gói Cơ bản. <button type="button" className="font-semibold underline" onClick={() => nav('/plans/checkout/pro?y=1&r=10')}>Nâng cấp ngay</button></p>}
    <div className="flex items-center gap-3 flex-wrap"><div className="inline-flex bg-slate-100 rounded-lg p-0.5">{[[TODAY, 'Hôm nay'], [addDays(TODAY, 1), 'Ngày mai']].map(([v, l]) => <button key={v} type="button" onClick={() => setD(v)} className={`px-3 h-9 rounded-md text-sm ${d === v ? 'bg-ink text-white font-semibold' : 'text-slate-600'}`}>{l}</button>)}</div>
      <input type="date" className="field !w-44 !h-9 !py-0" value={d} onChange={e => e.target.value && setD(e.target.value)} />
      <p className="text-xs text-slate-500 flex-1 min-w-[260px]">Quy tắc tự động: trả phòng → <b>dọn trả phòng</b> · ngày ở thứ 2 → <b>bổ sung nước, khăn</b> · ngày ở thứ 3 → <b>dọn đầy đủ</b>, rồi lặp lại. Có thể đổi từng phòng theo yêu cầu khách.</p></div>
    {groups.map(([t, list]) => <div key={t}><span className="inline-block px-3 py-1 rounded-full text-sm font-medium border mb-3 text-white border-transparent" style={{ background: KCOL[t] || '#64748b' }}>{t} ({list.length})</span>
      <div className="md:hidden space-y-3">{list.map(x => <div key={x.r.no} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-start justify-between gap-3"><div><b className="text-lg text-ink">{x.r.no}</b><div className="text-sm">{who(x)}</div></div><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${pill(x.r.st)}`}>{lab(x.r.st)}</span></div>
        <div className="mt-3 space-y-2">{kindSel(x)}{staffSel(x)}<div className="rounded-lg border px-3 py-2">{noteIn(x)}</div>{mod(x)}</div></div>)}</div>
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden max-md:hidden"><table className="w-full text-sm"><thead><tr className="border-b bg-slate-50/60 text-slate-500">{['Phòng', 'Khách', 'Trạng thái', 'Cách dọn', 'Nhân viên', 'Yêu cầu của khách / ghi chú'].map(h => <th key={h} className="px-5 py-3 text-left font-medium">{h}</th>)}</tr></thead>
        <tbody>{list.map(x => <tr key={x.r.no} className="border-b last:border-0"><td className="px-5 py-3.5 font-semibold">{x.r.no}</td><td className="px-5">{who(x)}</td><td className="px-5"><span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${pill(x.r.st)}`}>{lab(x.r.st)}</span></td>
          <td className="px-5 w-56">{kindSel(x)}{mod(x)}</td><td className="px-5 w-52">{staffSel(x)}</td><td className="px-5">{noteIn(x)}</td></tr>)}{!list.length && <tr><td colSpan={6} className="text-center text-slate-400 py-6">Không có phòng</td></tr>}</tbody></table></div></div>)}</div>;
}

export default function Housekeeping() {
  const [rooms, setRooms] = useState(ROOMS), [tab, setTab] = useState('b'), [staff, setStaff] = useState({}), [ov, setOv] = useState({});
  const setSt = (ids, st) => setRooms(rooms.map(r => ids.includes(r.no) ? { ...r, st } : r));

  return <><Title keep t={<>Buồng phòng <span className="align-middle ml-2 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-sm font-medium font-sans">{rooms.filter(r => r.st !== 'Ngưng sử dụng').length} phòng hoạt động</span></>} sub="Theo dõi thời gian thực, tiến độ vệ sinh và phân công dọn phòng" />
  <div className="flex items-center justify-between mb-6 max-md:flex-col max-md:items-stretch max-md:gap-3"><div className="inline-flex max-md:flex bg-white border border-slate-200 rounded-xl p-1">{[['b', LayoutGrid, 'Tình trạng buồng'], ['t', CalendarClock, 'Lịch dọn phòng'], ['d', ClipboardList, 'Chi tiết dọn phòng']].map(([k, I, l]) => <button key={k} type="button" onClick={() => setTab(k)} className={`px-4 py-2 rounded-lg text-sm inline-flex items-center gap-2 max-md:flex-1 max-md:justify-center max-md:px-2 max-md:text-[13px] ${tab === k ? 'bg-brand/10 text-brand-dark font-semibold' : 'text-slate-500 hover:text-ink'}`}><I className="w-4 h-4" />{l}</button>)}</div>
    <div className="flex items-center gap-5 max-md:flex-wrap max-md:gap-3">{tab !== 'd' && <div className="flex items-center gap-5 max-md:gap-x-4 max-md:gap-y-1 max-md:flex-wrap text-sm text-slate-600">{['Sạch', 'Đang dọn', 'Cần dọn', 'Ngưng sử dụng'].map(s => <span key={s} className="inline-flex items-center gap-1.5"><i className={`w-2.5 h-2.5 rounded-full ${STAT[s].dot}`} />{s}: {rooms.filter(r => r.st === s).length}</span>)}</div>}<Btn kind="ghost" onClick={() => { setRooms(rooms.map(r => ({ ...r }))); toast('Đã làm mới'); }}><RefreshCw className="w-4 h-4 mr-2 inline" />Làm mới</Btn></div></div>
    {tab === 'b' ? <Board rooms={rooms} setSt={setSt} /> : tab === 't' ? <HkTimeline rooms={rooms} setSt={setSt} staff={staff} setStaff={setStaff} ov={ov} setOv={setOv} /> : <Detail rooms={rooms} staff={staff} setStaff={setStaff} ov={ov} setOv={setOv} />}</>;
}
