import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Clock, ChevronDown, ChevronLeft, ChevronRight, Plus, Search, X } from 'lucide-react';
import { EMPTY_TAX, useTaxes } from './taxStore.js';

/* ---------- toast ---------- */
let pushToast = () => {};
export const toast = (t, err) => pushToast({ t, err, id: Math.random() });
// Hộp thoại xác nhận của hệ thống (thay cho confirm() của trình duyệt): ask('Nội dung', { ok: 'Xoá', danger: true }) → Promise<boolean>
let pushAsk = () => {};
export const ask = (msg, o = {}) => new Promise(res => pushAsk({ msg, res, ...o }));
export function Toaster() {
  const [list, setList] = useState([]), [dlg, setDlg] = useState(null);
  useEffect(() => { pushToast = x => { setList(l => [...l, x]); setTimeout(() => setList(l => l.filter(i => i !== x)), 2200); }; pushAsk = setDlg; }, []);
  const done = v => { dlg?.res(v); setDlg(null); };
  useEffect(() => { if (!dlg) return; const h = e => e.key === 'Escape' && done(false); window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h); }, [dlg]);
  return <><div className="fixed top-3 right-3 left-3 sm:left-auto sm:top-5 sm:right-5 z-[60] space-y-2">{list.map(x =>
    <div key={x.id} className={`px-4 py-3 rounded-lg shadow-lg text-white anim-pop ${x.err ? 'bg-red-600' : 'bg-emerald-600'}`}>{x.t}</div>)}</div>
    {dlg && <div className="fixed inset-0 z-[70] grid place-items-center bg-slate-900/40 backdrop-blur-[2px] anim-fade" onClick={() => done(false)}>
      <div className="w-[420px] max-w-[92vw] bg-white rounded-2xl shadow-2xl p-6 anim-pop" onClick={e => e.stopPropagation()}>
        <h3 className="font-serif text-lg font-bold text-ink">{dlg.title || 'Xác nhận'}</h3><p className="mt-2 text-slate-600">{dlg.msg}</p>
        <div className="mt-6 flex justify-end gap-2"><button type="button" autoFocus className="rounded-lg px-4 py-2.5 text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50" onClick={() => done(false)}>{dlg.cancel || 'Huỷ'}</button>
          <button type="button" className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 ${dlg.danger ? 'bg-red-600' : 'bg-ink'}`} onClick={() => done(true)}>{dlg.ok || 'Đồng ý'}</button></div></div></div>}</>;
}

/* ---------- form state ---------- */
export function useForm(init) {
  const [v, setV] = useState(init);
  return { v, set: (k, val) => setV(o => ({ ...o, [k]: val })), reset: x => setV(x) };
}

/* ---------- primitives ---------- */
const KINDS = { dark: 'bg-ink text-white', ghost: 'bg-white border border-slate-200 text-slate-700', gray: 'bg-slate-400 text-white', brand: 'bg-brand-dark text-white' };
export const Btn = ({ kind = 'dark', type = 'button', className = '', ...p }) =>
  <button type={type} {...p} className={`${KINDS[kind]} rounded-lg px-4 py-2.5 font-semibold text-sm hover:opacity-90 hover:shadow-sm disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap ${className}`} />;
// Trang danh sách: bỏ tiêu đề (giống Bán phòng), chỉ giữ nút hành động bên phải. Trang form dùng keep để giữ tiêu đề.
// Tên trang nay hiện ở thanh trên cùng (theo menu đang chọn) nên Title chỉ còn giữ phần nút bên phải
export const Title = ({ right }) => right ? <div className="flex justify-end mb-4 max-md:mb-3">{right}</div> : null;
// Tick chọn thuế/phí có sẵn (từ Cấu hình Thuế/Phí) hoặc nhập thêm thuế/phí. value: { ids: string[], extra: { id, name, rate }[] }
export const VatPick = ({ value, onChange, className = '' }) => {
  const [taxes] = useTaxes();
  const [adding, setAdding] = useState(false), [name, setName] = useState(''), [rate, setRate] = useState('');
  const v = value && typeof value === 'object' ? value : EMPTY_TAX, ids = v.ids || [], extra = v.extra || [];
  const toggle = id => onChange({ ids: ids.includes(id) ? ids.filter(x => x !== id) : [...ids, id], extra });
  const addExtra = () => {
    const r = Math.min(100, Math.max(0, +rate || 0));
    if (!(r > 0)) return toast('Nhập tỉ lệ % lớn hơn 0', true);
    onChange({ ids, extra: [...extra, { id: 'x' + Date.now().toString(36), name: name.trim() || 'Thuế/phí khác', rate: r }] });
    setName(''); setRate(''); setAdding(false);
  };
  const onKey = e => { if (e.key === 'Enter') { e.preventDefault(); addExtra(); } if (e.key === 'Escape') setAdding(false); };
  return <div className={`space-y-2 ${className}`}>
    <div className="flex flex-wrap items-center gap-2">
      {taxes.map(t => {
        const on = ids.includes(t.id);
        return <label key={t.id} className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm cursor-pointer select-none transition-colors ${on ? 'border-ink bg-ink/5 text-ink font-medium' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}>
          <input type="checkbox" className="rounded border-slate-300 text-ink focus:ring-0" checked={on} onChange={() => toggle(t.id)} />
          <span>{t.name} {t.rate}%</span>
        </label>;
      })}
      {extra.map(x => <span key={x.id} className="inline-flex items-center gap-1.5 rounded-lg border border-ink bg-ink/5 text-ink px-2.5 py-1.5 text-sm font-medium">
        <span>{x.name} {x.rate}%</span>
        <button type="button" title="Xoá" onClick={() => onChange({ ids, extra: extra.filter(y => y.id !== x.id) })} className="text-slate-400 hover:text-red-500"><X className="w-3.5 h-3.5" /></button>
      </span>)}
      {!adding && <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2.5 py-1.5 text-sm text-slate-600 hover:border-ink hover:text-ink"><Plus className="w-3.5 h-3.5" />Thêm thuế/phí</button>}
    </div>
    {adding && <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-slate-50 p-2">
      <input autoFocus className="field !py-1.5 !h-9 flex-1 min-w-[130px]" placeholder="Tên thuế/phí (mặc định: Thuế/phí khác)" value={name} onChange={e => setName(e.target.value)} onKeyDown={onKey} />
      <label className="relative"><input type="number" min="0" max="100" step="0.5" className="field !py-1.5 !h-9 !w-24 !pr-6 text-right" placeholder="%" value={rate} onChange={e => setRate(e.target.value)} onKeyDown={onKey} /><span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">%</span></label>
      <button type="button" onClick={addExtra} className="h-9 px-3 rounded-lg bg-ink text-white text-sm font-semibold">Thêm</button>
      <button type="button" onClick={() => setAdding(false)} className="h-9 px-2.5 rounded-lg border bg-white text-sm text-slate-600">Huỷ</button>
    </div>}
  </div>;
};
export const Card = ({ className = '', ...p }) => <div {...p} className={`bg-white border border-slate-200 rounded-xl ${className}`} />;
export const H2 = ({ children }) => <h3 className="font-serif font-bold text-ink text-base mb-3">{children}</h3>;
export const Badge = ({ children }) => <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">{children}</span>;

const pad = n => String(n).padStart(2, '0');
export function TimeField({ value, onChange, disabled }) {
  const [open, setOpen] = useState(false), [h, m] = (value || '00:00').split(':'), [dh, setDh] = useState(h), [dm, setDm] = useState(m);
  const mins = [...new Set([...Array.from({ length: 12 }, (_, i) => pad(i * 5)), m])].sort();
  const col = (list, cur, set) => <div className="h-56 overflow-y-auto rounded-xl bg-slate-50 p-1.5 space-y-1">{list.map(x => <button key={x} type="button" ref={el => { if (el && cur === x && !el.parentElement.dataset.done) { el.parentElement.scrollTop = el.offsetTop - 90; el.parentElement.dataset.done = 1; } }} onClick={() => set(x)} className={`w-full py-2.5 rounded-lg text-lg ${cur === x ? 'bg-ink text-white font-semibold' : 'text-slate-700'}`}>{x}</button>)}</div>;
  return <><button type="button" disabled={disabled} onClick={() => { setDh(h); setDm(m); setOpen(true); }} className="field flex items-center justify-between gap-2 text-left disabled:bg-slate-100"><span>{value || '--:--'}</span><Clock className="w-4 h-4 text-slate-500" /></button>
    {open && createPortal(<><div className="fixed inset-0 bg-black/40 z-[60] anim-fade" onClick={() => setOpen(false)} />
      <div className="fixed inset-x-0 bottom-0 z-[61] rounded-t-2xl bg-white p-4 pb-6 shadow-2xl anim-rise"><div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" /><div className="font-semibold text-ink mb-3">Chọn giờ</div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">{col(Array.from({ length: 24 }, (_, i) => pad(i)), dh, setDh)}<b className="text-xl">:</b>{col(mins, dm, setDm)}</div>
        <div className="flex gap-2 mt-4 [&>button]:flex-1"><Btn kind="ghost" onClick={() => setOpen(false)}>Huỷ</Btn><Btn onClick={() => { onChange(`${dh}:${dm}`); setOpen(false); }}>Xong</Btn></div></div></>, document.body)}</>;
}
export function Input({ label, f, k, type = 'text', ph, req, className = '', ...rest }) {
  const narrow = useNarrow();
  if (type === 'time' && narrow) return <div className={`block ${className}`}>{label && <span className="lbl">{label}</span>}<TimeField value={f.v[k]} onChange={x => f.set(k, x)} disabled={rest.disabled} /></div>;
  return <label className={`block ${className}`}>{label && <span className="lbl">{label}</span>}
    <input type={type} required={req} placeholder={ph} className="field" value={f.v[k] ?? ''} onChange={e => f.set(k, e.target.value)} {...rest} /></label>;
}
const useNarrow = () => { const q = '(max-width:767px)', [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => { const mq = window.matchMedia(q), h = () => setM(mq.matches); mq.addEventListener('change', h); return () => mq.removeEventListener('change', h); }, []); return m; };
export function Select({ label, f, k, opts, className = '', ...rest }) {
  const narrow = useNarrow(), [open, setOpen] = useState(false), val = f.v[k] ?? '', O = opts.map(o => Array.isArray(o) ? o : [o, o]), cur = O.find(o => String(o[0]) === String(val)) || (val === '' ? O[0] : null);
  return <div className={`block ${className}`}>{label && <span className="lbl">{label}</span>}
    {narrow ? <><button type="button" disabled={rest.disabled} onClick={() => setOpen(true)} className="field flex items-center justify-between gap-2 text-left disabled:bg-slate-100"><span className="truncate">{cur ? cur[1] : val}</span><ChevronDown className="w-4 h-4 shrink-0 text-slate-400" /></button>
      {open && createPortal(<><div className="fixed inset-0 bg-black/40 z-[60] anim-fade" onClick={() => setOpen(false)} />
        <div className="fixed inset-x-0 bottom-0 z-[61] max-h-[70vh] overflow-y-auto rounded-t-2xl bg-white p-3 pb-6 shadow-2xl anim-rise"><div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-200" />{label && <div className="px-3 pb-2 text-sm font-semibold text-ink">{String(label).replace(' *', '')}</div>}
          {O.map(([v, l]) => { const on = String(v) === String(val); return <button key={v} type="button" onClick={() => { f.set(k, v); setOpen(false); }} className={`w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-[15px] text-left ${on ? 'bg-brand/10 text-brand-dark font-semibold' : 'text-slate-700'}`}><span>{l}</span>{on && <span>✓</span>}</button>; })}</div></>, document.body)}</>
    : <select className="field pr-9" value={val} onChange={e => f.set(k, e.target.value)} {...rest}>
      {O.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>}</div>;
}
export const Area = ({ label, f, k, rows = 3, ph }) => <label className="block"><span className="lbl">{label}</span>
  <textarea rows={rows} placeholder={ph} className="field" value={f.v[k] ?? ''} onChange={e => f.set(k, e.target.value)} /></label>;
export const Toggle = ({ checked, onChange, label }) => <label className="inline-flex items-center gap-2 cursor-pointer">
  <input type="checkbox" className="peer sr-only" checked={!!checked} onChange={e => onChange(e.target.checked)} />
  <span className="w-11 h-6 rounded-full bg-slate-300 peer-checked:bg-ink relative transition after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-5 after:h-5 after:bg-white after:rounded-full after:transition peer-checked:after:translate-x-5" />{label}</label>;
export const Check = ({ label, checked, onChange }) => <label className="inline-flex items-center gap-2 text-sm">
  <input type="checkbox" className="rounded" checked={!!checked} onChange={e => onChange(e.target.checked)} />{label}</label>;
export const FToggle = ({ f, k, label }) => <Toggle checked={f.v[k]} onChange={x => f.set(k, x)} label={label} />;
export const FCheck = ({ f, k, label }) => <Check checked={f.v[k]} onChange={x => f.set(k, x)} label={label} />;
export const Radios = ({ f, k, opts }) => <div className="flex gap-5 py-2.5">{opts.map(o =>
  <label key={o} className="inline-flex items-center gap-2 text-sm"><input type="radio" checked={f.v[k] === o} onChange={() => f.set(k, o)} />{o}</label>)}</div>;
export const Tabs = ({ items, value, onChange, equal }) => <div className={`${equal ? 'inline-grid grid-flow-col auto-cols-fr text-center max-md:grid' : 'inline-flex max-md:flex'} max-w-full overflow-x-auto bg-slate-100 rounded-xl p-1 mb-4`}>{items.map(([id, t]) =>
  <button key={id} type="button" onClick={() => onChange(id)} className={`px-4 py-2 rounded-lg max-md:flex-1 max-md:px-2 ${value === id ? 'bg-white text-ink font-semibold shadow-sm' : 'text-slate-500'}`}>{t}</button>)}</div>;
export const Seg = ({ items, value, onChange, className = '' }) => <div className={`inline-flex bg-white border rounded-xl p-1 ${className}`}>{items.map(([id, t]) =>
  <button key={id} type="button" onClick={() => onChange(id)} className={`px-4 py-1.5 rounded-lg max-md:flex-1 max-md:px-2 max-md:text-[13px] whitespace-nowrap ${value === id ? 'bg-ink text-white' : ''}`}>{t}</button>)}</div>;
export const SearchBox = ({ value, onChange, ph }) => <div className="relative w-full sm:w-80"><input className="field pl-10" placeholder={ph} value={value} onChange={e => onChange(e.target.value)} /><Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" /></div>;

export const Table = ({ head, rows }) => <table className="w-full text-left"><thead><tr className="text-xs uppercase text-slate-500 border-b border-slate-200">
  {head.map(h => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr></thead>
  <tbody className="divide-y divide-slate-100">{rows.length ? rows.map(r => <tr key={r.key} className="hover:bg-slate-50">{r.cells.map((c, i) => <td key={i} className="px-4 py-3.5">{c}</td>)}</tr>)
    : <tr><td colSpan={head.length} className="text-center text-slate-400 py-12">Chưa có dữ liệu</td></tr>}</tbody></table>;
export const Pager = ({ n, label }) => <div className="flex justify-between items-center mt-4 text-slate-500">
  <div className="flex items-center gap-2">{label} <select className="field !w-20 !py-1.5"><option>10</option></select></div><span>{n}</span>
  <div className="flex gap-1"><Btn kind="ghost"><ChevronLeft className="w-4 h-4" /></Btn><Btn kind="ghost"><ChevronRight className="w-4 h-4" /></Btn></div></div>;
export const Back = ({ to, children }) => { const nav = useNavigate();
  return <button type="button" onClick={() => nav(to)} className="inline-flex items-center gap-1 text-slate-700 mb-3"><ArrowLeft className="w-4 h-4" /> {children}</button>; };
export function Footer({ ok }) { const nav = useNavigate();
  return <div className="sticky bottom-0 z-10 mt-5 px-5 py-3 bg-white/90 backdrop-blur border border-slate-200 rounded-xl flex items-center justify-end gap-2 shadow-[0_-4px_12px_rgba(0,0,0,.04)]">
    <Btn kind="ghost" onClick={() => nav(-1)}>Huỷ</Btn><Btn type="submit">{ok}</Btn></div>; }
export const RowActions = ({ onEdit, onDel, extra }) => <div className="flex gap-3 items-center text-slate-500">
  {extra && <button type="button" onClick={extra[1]} className="text-brand-dark">{extra[0]}</button>}<button type="button" onClick={onEdit}>✎ Sửa</button><button type="button" onClick={onDel} className="text-red-500">Xoá</button></div>;

/* Multi-select dropdown: label shows "Tất cả N" when everything is ticked */
export function MultiSelect({ label, opts, value, onChange, className = '', inline }) {
  const narrow = useNarrow(), [open, setOpen] = useState(false), [q, setQ] = useState(''), [rt, setRt] = useState(false), ref = useRef(null);
  useEffect(() => { // close on outside click (desktop dropdown)
    const h = e => { if (!window.matchMedia('(max-width:767px)').matches && ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);
  const all = value.length === opts.length;
  const text = all ? `Tất cả ${opts.length}` : value.length === 0 ? 'Chưa chọn' : value.length === 1 ? (opts.find(o => o[0] === value[0]) || ['', '—'])[1] : `${value.length} đã chọn`;
  const toggle = v => onChange(value.includes(v) ? value.filter(x => x !== v) : [...value, v]);
  return <div ref={ref} className={`relative ${className}`}>{!inline && <span className="lbl">{label}</span>}
    <button type="button" onClick={() => { setRt(ref.current.getBoundingClientRect().left + 264 > window.innerWidth); setOpen(o => !o); }} className={`field flex justify-between items-center gap-2 text-left ${inline ? "!py-2" : ""}`}><span className="truncate">{inline && <span className="text-slate-400">{label}: </span>}{text}</span><ChevronDown className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} /></button>
    {open && narrow && createPortal(<><div className="fixed inset-0 bg-black/40 z-[60] anim-fade" onClick={() => setOpen(false)} />
      <div className="fixed inset-x-0 bottom-0 z-[61] max-h-[80vh] flex flex-col rounded-t-2xl bg-white p-3 pb-5 shadow-2xl anim-rise"><div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-200 shrink-0" /><div className="px-2 pb-2 font-semibold text-ink shrink-0">{label}</div>
        <div className="relative mb-2 shrink-0"><Search className="w-4 h-4 absolute left-3 top-3.5 text-slate-400" /><input className="field !pl-9" placeholder="Tìm kiếm" value={q} onChange={e => setQ(e.target.value)} /></div>
        <div className="flex gap-3 px-2 pb-2 mb-1 border-b text-sm shrink-0"><button type="button" className="text-brand-dark font-medium" onClick={() => onChange(opts.map(o => o[0]))}>Chọn tất cả</button><span className="text-slate-300">|</span><button type="button" className="text-slate-500" onClick={() => onChange([])}>Xóa</button></div>
        <div className="overflow-y-auto min-h-0">{opts.filter(([, l]) => l.toLowerCase().includes(q.toLowerCase())).map(([v, l]) => <label key={v} className="flex items-center gap-3 px-2 py-3 rounded-lg active:bg-slate-50"><input type="checkbox" className="rounded w-5 h-5" checked={value.includes(v)} onChange={() => toggle(v)} />{l}</label>)}</div>
        <Btn className="mt-3 w-full shrink-0" onClick={() => setOpen(false)}>Xong</Btn></div></>, document.body)}
    {open && !narrow && <div className={`absolute z-50 mt-1 w-full max-md:w-64 ${rt ? 'max-md:right-0' : ''} bg-white border border-slate-200 rounded-xl shadow-xl anim-drop p-2 max-h-64 overflow-y-auto`}>
      <input className="field !py-1.5 mb-2" placeholder="Tìm kiếm" value={q} onChange={e => setQ(e.target.value)} />
      <div className="flex gap-3 px-2 pb-2 mb-1 border-b text-sm"><button type="button" className="text-brand" onClick={() => onChange(opts.map(o => o[0]))}>Chọn tất cả</button><span className="text-slate-300">|</span><button type="button" className="text-slate-400" onClick={() => onChange([])}>Xóa</button></div>
      {opts.filter(([, l]) => l.toLowerCase().includes(q.toLowerCase())).map(([v, l]) => <label key={v} className="flex items-center gap-2 px-2 py-1.5 hover:bg-slate-50 rounded"><input type="checkbox" className="rounded" checked={value.includes(v)} onChange={() => toggle(v)} />{l}</label>)}
    </div>}</div>;
}

/* Lịch chọn ngày cho điện thoại: chặn bảng lịch mặc định của trình duyệt (tràn khung) và mở bảng trượt từ đáy */
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function MobileDatePicker() {
  const [st, setSt] = useState(null), [mo, setMo] = useState(new Date());
  useEffect(() => {
    const h = e => { const el = e.target; if (!(el instanceof HTMLInputElement) || el.type !== 'date' || el.disabled || el.readOnly || !window.matchMedia('(max-width:767px)').matches) return;
      e.preventDefault(); e.stopPropagation(); el.blur(); const v = el.value ? new Date(el.value + 'T00:00:00') : new Date(); setMo(new Date(v.getFullYear(), v.getMonth(), 1)); setSt({ el, v: el.value, min: el.min, max: el.max }); };
    document.addEventListener('click', h, true);
    // luôn hiển thị dd/mm/yyyy (CSS đọc data-d) — không phụ thuộc ngôn ngữ hệ điều hành
    const fmt = el => { const d = el.value ? el.value.split('-').reverse().join('/') : 'dd/mm/yyyy'; if (el.dataset.d !== d) el.dataset.d = d; el.toggleAttribute('data-e', !el.value); };
    const sync = () => document.querySelectorAll('input[type=date]').forEach(fmt);
    sync(); const mo = new MutationObserver(sync); mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['value'] });
    document.addEventListener('input', sync, true); document.addEventListener('change', sync, true);
    return () => { document.removeEventListener('click', h, true); mo.disconnect(); document.removeEventListener('input', sync, true); document.removeEventListener('change', sync, true); };
  }, []);
  if (!st) return null;
  const y = mo.getFullYear(), m = mo.getMonth(), lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), today = iso(new Date());
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => iso(new Date(y, m, i + 1)))];
  const set = v => { const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; setter.call(st.el, v); st.el.dispatchEvent(new Event('input', { bubbles: true })); setSt(null); };
  const bad = d => (st.min && d < st.min) || (st.max && d > st.max);
  return createPortal(<><div className="fixed inset-0 bg-black/40 z-[60] anim-fade" onClick={() => setSt(null)} />
    <div className="fixed inset-x-0 bottom-0 z-[61] rounded-t-2xl bg-white p-4 pb-5 shadow-2xl anim-rise"><div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200" />
      <div className="flex items-center justify-between mb-3"><button type="button" className="w-10 h-10 grid place-items-center rounded-lg border" onClick={() => setMo(new Date(y, m - 1, 1))}><ChevronLeft className="w-4 h-4" /></button><b className="text-ink">Tháng {m + 1}, {y}</b><button type="button" className="w-10 h-10 grid place-items-center rounded-lg border" onClick={() => setMo(new Date(y, m + 1, 1))}><ChevronRight className="w-4 h-4" /></button></div>
      <div className="grid grid-cols-[repeat(7,minmax(0,1fr))] text-center text-xs text-slate-400 mb-1">{['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => <span key={d} className="py-1">{d}</span>)}</div>
      <div className="grid grid-cols-[repeat(7,minmax(0,1fr))] gap-y-1">{cells.map((d, i) => d ? <button key={d} type="button" disabled={bad(d)} onClick={() => set(d)} className={`h-10 rounded-lg text-sm ${d === st.v ? 'bg-ink text-white font-semibold' : d === today ? 'border border-brand text-brand-dark' : 'text-slate-700'} disabled:text-slate-300`}>{+d.slice(8)}</button> : <span key={'e' + i} />)}</div>
      <div className="flex gap-2 mt-4 [&>button]:flex-1"><Btn kind="ghost" onClick={() => setSt(null)}>Huỷ</Btn><Btn disabled={bad(today)} onClick={() => set(today)}>Hôm nay</Btn></div></div></>, document.body);
}

/* Mọi <select> thường: chặn danh sách mặc định của trình duyệt. Điện thoại → bảng trượt từ đáy; máy tính → danh sách bo tròn ngay dưới ô (đồng bộ với Select/MultiSelect) */
export function MobileSelectSheet() {
  const [st, setSt] = useState(null);
  useEffect(() => {
    const h = e => { const el = e.target; if (!(el instanceof HTMLSelectElement) || el.multiple || el.disabled) return;
      e.preventDefault(); e.stopPropagation(); el.blur();
      if (e.type === 'click') return;
      const lbl = el.closest('label, div')?.querySelector('.lbl, span.block, span');
      setSt({ el, rect: el.getBoundingClientRect(), mobile: window.matchMedia('(max-width:767px)').matches, title: (lbl?.textContent || '').replace(/\s*\*\s*$/, '').trim().slice(0, 60), opts: [...el.options].map(o => ({ v: o.value, t: o.textContent, d: o.disabled })), v: el.value }); };
    document.addEventListener('mousedown', h, true); document.addEventListener('click', h, true);
    return () => { document.removeEventListener('mousedown', h, true); document.removeEventListener('click', h, true); };
  }, []);
  useEffect(() => { if (!st) return; const c = () => setSt(null), k = e => e.key === 'Escape' && c(); window.addEventListener('resize', c); window.addEventListener('keydown', k); return () => { window.removeEventListener('resize', c); window.removeEventListener('keydown', k); }; }, [st]);
  if (!st) return null;
  const pick = v => { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(st.el, v); st.el.dispatchEvent(new Event('change', { bubbles: true })); setSt(null); };
  if (!st.mobile) { const r = st.rect, below = window.innerHeight - r.bottom - 12, up = below < 200 && r.top > below, mh = Math.min(288, up ? r.top - 12 : below);
    return createPortal(<><div className="fixed inset-0 z-[60]" onMouseDown={() => setSt(null)} onWheel={() => setSt(null)} />
      <div className="fixed z-[61] overflow-y-auto rounded-xl border border-slate-200 bg-white py-1.5 shadow-xl anim-drop" style={{ left: r.left, minWidth: r.width, maxHeight: mh, ...(up ? { bottom: window.innerHeight - r.top + 4 } : { top: r.bottom + 4 }) }}>
        {st.opts.map(o => { const on = o.v === st.v; return <button key={o.v} type="button" disabled={o.d} onClick={() => pick(o.v)} className={`w-full flex items-center justify-between gap-4 px-4 py-2.5 text-[15px] text-left whitespace-nowrap hover:bg-slate-50 disabled:opacity-40 ${on ? 'text-brand-dark font-semibold bg-brand/5' : 'text-slate-700'}`}><span>{o.t}</span>{on && <span>✓</span>}</button>; })}</div></>, document.body); }
  return createPortal(<><div className="fixed inset-0 bg-black/40 z-[60] anim-fade" onClick={() => setSt(null)} />
    <div className="fixed inset-x-0 bottom-0 z-[61] max-h-[70vh] overflow-y-auto rounded-t-2xl bg-white p-3 pb-6 shadow-2xl anim-rise"><div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-200" />{st.title && <div className="px-3 pb-2 text-sm font-semibold text-ink">{st.title}</div>}
      {st.opts.map(o => { const on = o.v === st.v; return <button key={o.v} type="button" disabled={o.d} onClick={() => pick(o.v)} className={`w-full flex items-center justify-between gap-3 px-3 py-3 rounded-xl text-[15px] text-left disabled:opacity-40 ${on ? 'bg-brand/10 text-brand-dark font-semibold' : 'text-slate-700'}`}><span>{o.t}</span>{on && <span>✓</span>}</button>; })}</div></>, document.body);
}

/* Chọn mục kiểu "Cài đặt" cho điện thoại: nhãn bo tròn + bảng trượt từ đáy (thay cho hàng tab chật) */
export function SheetTabs({ items, value, onChange }) {
  const [open, setOpen] = useState(false), cur = items.find(([k]) => k === value);
  return <div className="md:hidden mb-4"><button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-full bg-brand/10 text-brand-dark font-semibold pl-4 pr-3 py-2 max-w-full"><span className="truncate">{cur?.[1]}</span><ChevronDown className="w-4 h-4 shrink-0" /></button>
    {open && createPortal(<><div className="fixed inset-0 bg-black/40 z-[60] anim-fade" onClick={() => setOpen(false)} />
      <div className="fixed inset-x-0 bottom-0 z-[61] max-h-[70vh] overflow-y-auto rounded-t-2xl bg-white p-3 pb-6 shadow-2xl anim-rise"><div className="mx-auto mb-2 h-1 w-10 rounded-full bg-slate-200" />
        {items.map(([k, l]) => { const on = k === value; return <button key={k} type="button" onClick={() => { onChange(k); setOpen(false); }} className={`w-full flex items-center justify-between gap-3 px-3 py-3.5 rounded-xl text-[15px] text-left ${on ? 'bg-brand/10 text-brand-dark font-semibold' : 'text-slate-700'}`}><span>{l}</span>{on && <span>✓</span>}</button>; })}</div></>, document.body)}</div>;
}
