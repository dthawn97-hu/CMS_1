import { useState } from 'react';
import { Check, ChevronDown, Pencil, Plus, Trash2, X } from 'lucide-react';
import { money, uid } from '../store.jsx';
import { Btn, toast } from '../ui.jsx';

// Dịch vụ giá trị gia tăng gắn vào chính sách giá (theo mẫu extranet): chọn dịch vụ → đặt giá → xem lại & lưu. Tối đa 5 dịch vụ / chính sách.
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');
// type: time = chọn giờ · pct = giảm giá % / tín dụng VND · không có = chỉ chọn
const SVC = { early: { n: 'Nhận phòng sớm', type: 'time', q: 'Khách có thể nhận phòng sớm nhất là vào', d: 'Thu hút khách bằng sự linh hoạt họ yêu thích' },
  taxi: { n: 'Đưa đón sân bay hai chiều', d: 'Đơn giản hóa việc đến và đi để cải thiện sự hài lòng của khách' },
  fnb: { n: 'Giảm giá cho đồ ăn và đồ uống', type: 'pct', d: 'Tăng chi tiêu trong thời gian lưu trú, tạo trải nghiệm tốt hơn' },
  park: { n: 'Chỗ đỗ xe' }, psf: { n: 'Gói "Park, sleep & fly"', tag: 'Mới' }, net: { n: 'Internet tốc độ cao cho từng phòng' },
  wine: { n: 'Chai rượu vang' }, champ: { n: 'Chai rượu sâm-panh' },
  lin: { n: 'Nhận phòng trễ', type: 'time', q: 'Khách có thể nhận phòng trễ nhất là vào' }, lout: { n: 'Trả phòng trễ', type: 'time', q: 'Khách có thể trả phòng trễ nhất là vào' },
  onsite: { n: 'Tín dụng hoặc giảm giá cho dịch vụ tại chỗ nghỉ' }, spa: { n: 'Quyền sử dụng spa' }, massage: { n: 'Mát-xa' }, safari1: { n: 'Đi xe khám phá safari' }, safari2: { n: 'Đi bộ khám phá safari' } };
const FEATURED = ['early', 'taxi', 'fnb'];
const GROUPS = [['Chỗ đỗ xe & dịch vụ đưa đón', ['park', 'taxi', 'psf']], ['Dịch vụ internet', ['net']], ['Đồ ăn & thức uống', ['fnb', 'wine', 'champ']], ['Nhận và trả phòng', ['early', 'lin', 'lout']], ['Dịch vụ tại chỗ nghỉ', ['onsite']], ['Chăm sóc sức khỏe', ['spa', 'massage']], ['Hoạt động', ['safari1', 'safari2']]];
export const MAX_VAS = 5;
const describe = s => { const d = SVC[s.svc]; return d.type === 'time' ? `${d.n} · ${s.time}` : d.type === 'pct' ? `${d.n} · ${s.mode === 'Tín dụng' ? money(s.val) + ' VND' : s.val + '%'}` : d.n; };
const BLANK = { time: '', mode: 'Giảm giá', val: '', gia: '' };
const Dot = ({ on }) => <span className={`w-5 h-5 shrink-0 rounded-full border-2 grid place-items-center ${on ? 'border-brand-dark' : 'border-slate-300'}`}>{on && <span className="w-2.5 h-2.5 rounded-full bg-brand-dark" />}</span>;
const Tick = ({ on }) => <span className={`w-5 h-5 shrink-0 rounded border-2 grid place-items-center ${on ? 'border-brand-dark bg-brand-dark text-white' : 'border-slate-300'}`}>{on && <Check className="w-3.5 h-3.5" />}</span>;

// Chọn nhiều dịch vụ ở bước 1, đặt giá riêng cho từng dịch vụ ở bước 2; edit = dịch vụ đang sửa (nếu có), count = số dịch vụ khác đã có trong chính sách
function Wizard({ edit, count, unit, onSave, onClose }) {
  const [step, setStep] = useState(1), [sel, setSel] = useState(edit ? { [edit.svc]: edit } : {}), [ten, setTen] = useState(edit?.ten || ''), [more, setMore] = useState(false), keys = Object.keys(sel);
  const toggle = k => setSel(o => { if (o[k]) { const { [k]: _, ...r } = o; return r; } const n = { ...o }; if (FEATURED.includes(k)) FEATURED.forEach(f => delete n[f]); // 3 thẻ nổi bật chỉ chọn 1
    if (Object.keys(n).length >= MAX_VAS - count) { toast(`Tối đa ${MAX_VAS} dịch vụ cho mỗi chính sách giá`, true); return o; } return { ...n, [k]: { ...BLANK } }; });
  const upd = (k, p) => setSel(o => ({ ...o, [k]: { ...o[k], ...p } }));
  const okStep1 = keys.length > 0 && keys.every(k => { const t = SVC[k].type, v = sel[k]; return (t !== 'time' || v.time) && (t !== 'pct' || +v.val > 0); }), okStep2 = keys.every(k => +sel[k].gia > 0);
  const Param = k => { const sv = SVC[k], d = sel[k]; return sv.type === 'time' ? <label className="block mt-3 ml-8"><span className="lbl">{sv.q}</span><select className="field !w-48" value={d.time} onChange={e => upd(k, { time: e.target.value })}><option value="">Chọn</option>{HOURS.map(h => <option key={h}>{h}</option>)}</select></label>
    : sv.type === 'pct' ? <div className="mt-3 ml-8 space-y-2"><div className="flex gap-5">{['Giảm giá', 'Tín dụng'].map(m => <label key={m} className="inline-flex items-center gap-2 text-sm"><input type="radio" checked={d.mode === m} onChange={() => upd(k, { mode: m })} />{m}</label>)}</div>
      <label className="flex items-center gap-2"><span className="lbl !mb-0">{d.mode === 'Giảm giá' ? 'Giá trị giảm giá' : 'Giá trị tín dụng'}</span><input type="number" min="0" className="field !w-28" value={d.val} onChange={e => upd(k, { val: e.target.value })} /><span className="text-slate-500">{d.mode === 'Giảm giá' ? '%' : 'VND'}</span></label></div> : null; };
  const Row = ({ label, children, to }) => <div className="flex items-start gap-4 py-3 border-b last:border-0 border-slate-100"><div className="w-40 shrink-0 font-semibold text-sm">{label}</div><div className="flex-1 text-sm">{children}</div>{to && <button type="button" className="text-brand-dark text-sm hover:underline" onClick={() => setStep(to)}>Chỉnh sửa</button>}</div>;
  const save = () => onSave(keys.map(k => ({ ...sel[k], svc: k, id: edit?.svc === k ? edit.id : uid(), val: +sel[k].val || 0, gia: +sel[k].gia, ten: keys.length === 1 ? ten : '' })));
  const foot = <>{step < 3 ? <Btn disabled={step === 1 ? !okStep1 : !okStep2} onClick={() => setStep(step + 1)}>Tiếp tục</Btn> : <Btn onClick={save}>Lưu</Btn>}
    {step > 1 && <Btn kind="ghost" onClick={() => setStep(step - 1)}>Quay lại</Btn>}<div className="flex-1" /><Btn kind="ghost" onClick={onClose}>Hủy</Btn></>;
  return <Shell steps={['Chọn dịch vụ', 'Đặt giá', 'Xem lại & lưu']} step={step} setStep={setStep} onClose={onClose} foot={foot}>
    {step === 1 && <><h3 className="font-serif font-bold text-lg">Chọn dịch vụ giá trị gia tăng muốn cung cấp</h3><p className="text-sm text-slate-500 -mt-2">Ba thẻ đầu chỉ chọn được 1; các dịch vụ trong danh sách đầy đủ chọn được nhiều. Mỗi dịch vụ được đặt giá riêng ở bước sau.</p>
      <div className="space-y-2.5">{FEATURED.map(k => { const on = !!sel[k]; return <div key={k} onClick={() => toggle(k)} className={`rounded-lg border p-4 cursor-pointer ${on ? 'border-2 border-brand-dark' : 'border-slate-200 hover:bg-slate-50'}`}><div className="flex items-center gap-3"><Dot on={on} /><div><div className="font-semibold">{SVC[k].n}</div><div className="text-sm text-slate-500">{SVC[k].d}</div></div></div>{on && <div onClick={e => e.stopPropagation()}>{Param(k)}</div>}</div>; })}</div>
      <button type="button" onClick={() => setMore(!more)} className="w-full flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 font-semibold text-left">Xem danh sách đầy đủ các dịch vụ giá trị gia tăng<ChevronDown className={`w-5 h-5 transition-transform ${more ? 'rotate-180' : ''}`} /></button>
      {more && <div className="space-y-4 rounded-lg border border-slate-200 p-4">{GROUPS.map(([g, ks]) => <div key={g}><div className="font-semibold text-sm mb-1.5">{g}</div>{ks.map(k => { const on = !!sel[k]; return <div key={k}><label className="flex items-center gap-2 py-1 text-sm cursor-pointer"><input type="checkbox" className="rounded" checked={on} onChange={() => toggle(k)} />{SVC[k].n}{SVC[k].tag && <span className="px-1.5 rounded bg-green-700 text-white text-[10px]">{SVC[k].tag}</span>}</label>{on && <div className="mb-2">{Param(k)}</div>}</div>; })}</div>)}</div>}
      <label className="block"><span className="lbl">Tên tùy chọn</span><input className="field disabled:bg-slate-100" disabled={keys.length > 1} value={keys.length > 1 ? '' : ten} placeholder={keys.length > 1 ? 'Chỉ đặt tên khi chọn 1 dịch vụ' : ''} onChange={e => setTen(e.target.value)} /><span className="block mt-1.5 rounded bg-slate-100 px-3 py-2 text-xs text-slate-500">Tên này là để Quý vị tham khảo. Khách sẽ không thấy tên này.</span></label></>}
    {step === 2 && <><h3 className="font-serif font-bold text-lg">Đặt giá cho từng dịch vụ</h3><p className="text-sm text-slate-500 -mt-2">Hãy thiết lập giá để phản ánh giá trị của từng dịch vụ. Mức giá này sẽ được thêm vào giá của chính sách giá.</p>
      {keys.map(k => <div key={k} className="rounded-lg border border-slate-200 p-4"><div className="font-semibold">{SVC[k].n}</div><div className="text-xs text-slate-500">{describe({ ...sel[k], svc: k })}</div>
        <label className="block mt-3"><span className="lbl">Giá *</span><span className="flex items-center gap-2"><input type="number" min="0" className="field !w-44" value={sel[k].gia} onChange={e => upd(k, { gia: e.target.value })} /><span className="text-slate-500 text-sm">VND mỗi {unit}</span></span></label></div>)}</>}
    {step === 3 && <><h3 className="font-serif font-bold text-lg">Xem lại và lưu</h3><div className="rounded-lg border border-slate-200 px-4">
      {keys.length === 1 && <Row label="Tên" to={1}>{ten || <span className="text-slate-400">Chưa đặt tên</span>}</Row>}
      {keys.map(k => <Row key={k} label={SVC[k].n} to={2}><div>{describe({ ...sel[k], svc: k })}</div><div className="text-slate-500">VND {money(+sel[k].gia)} / {unit}</div></Row>)}</div></>}
  </Shell>;
}

export function ValueAdded({ list = [], onChange, unit = 'ngày' }) {
  const [wz, setWz] = useState(null);
  const save = items => { onChange([...(wz.id ? list.filter(x => x.id !== wz.id) : list), ...items]); setWz(null); toast('Đã lưu dịch vụ'); };
  return <div><p className="text-sm text-slate-500 mb-3">Mỗi chính sách giá có thể có tối đa {MAX_VAS} dịch vụ giá trị gia tăng, chẳng hạn như chỗ đỗ xe, mát-xa và tín dụng.</p>
    {list.length > 0 && <div className="space-y-2 mb-3">{list.map(s => <div key={s.id} className="flex items-center gap-3 rounded-lg border border-slate-200 px-4 py-3"><div className="min-w-0 flex-1"><div className="font-medium text-sm truncate">{s.ten || SVC[s.svc].n}</div><div className="text-xs text-slate-500 truncate">{describe(s)} · VND {money(s.gia)} / {unit}</div></div>
      <button type="button" title="Sửa" className="p-1.5 text-slate-500 hover:text-ink" onClick={() => setWz(s)}><Pencil className="w-4 h-4" /></button>
      <button type="button" title="Xoá" className="p-1.5 text-slate-400 hover:text-red-500" onClick={() => onChange(list.filter(x => x.id !== s.id))}><Trash2 className="w-4 h-4" /></button></div>)}</div>}
    <button type="button" disabled={list.length >= MAX_VAS} onClick={() => setWz({})} className="inline-flex items-center gap-1.5 text-brand-dark font-medium text-sm hover:underline disabled:opacity-40 disabled:no-underline"><Plus className="w-4 h-4" />Thêm dịch vụ giá trị gia tăng mới</button>
    {wz && <Wizard edit={wz.id ? wz : null} count={wz.id ? list.length - 1 : list.length} unit={unit} onSave={save} onClose={() => setWz(null)} />}</div>;
}

// Khung drawer có thanh bước dùng chung cho các trình hướng dẫn trong chính sách giá
function Shell({ steps, step, setStep, onClose, foot, children }) {
  return <div className="fixed inset-0 z-50 bg-black/60 anim-fade" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <div className="absolute right-0 top-0 h-full drawer-w bg-white flex flex-col anim-slide">
      <div className="flex items-center gap-3 px-6 py-4 border-b shrink-0"><ol className="flex-1 flex items-center">{steps.map((t, i) => { const n = i + 1, done = step > n, cur = step === n; return <li key={t} className="flex items-center flex-1 last:flex-none"><button type="button" disabled={!done} onClick={() => setStep(n)} className="flex items-center gap-2 disabled:cursor-default"><span className={'w-7 h-7 shrink-0 rounded-full grid place-items-center text-xs font-bold ' + (done ? 'bg-brand-dark text-white' : cur ? 'bg-ink text-white ring-4 ring-ink/10' : 'bg-slate-100 text-slate-400')}>{done ? <Check className="w-4 h-4" /> : n}</span><span className={'text-sm whitespace-nowrap ' + (cur ? 'font-semibold text-ink' : done ? 'text-slate-700' : 'text-slate-400')}>{t}</span></button>{n < steps.length && <span className={'flex-1 h-0.5 mx-3 rounded ' + (done ? 'bg-brand-dark' : 'bg-slate-200')} />}</li>; })}</ol>
        <button type="button" title="Đóng" onClick={onClose} className="shrink-0 text-slate-400 hover:text-ink"><X className="w-5 h-5" /></button></div>
      <div className="p-6 space-y-4 flex-1 overflow-y-auto">{children}</div>
      <div className="flex gap-3 px-6 py-4 border-t shrink-0">{foot}</div></div></div>;
}

// Chính sách hủy phòng & thanh toán trước của giá Booking Engine (theo mẫu extranet): hủy → trả trước → xem lại
const DEADLINES = ['mọi lúc', 'đến 18:00 ngày nhận phòng', 'đến 14:00 ngày nhận phòng', 'đến 1 ngày trước khi tới nhận phòng', ...[2, 3, 5, 7, 14, 21, 28, 30, 42, 60].map(n => `đến ${n} ngày trước khi tới`)];
const FEES = ['100% tổng tiền phòng', '50% tổng tiền phòng', 'Tiền phòng đêm đầu tiên'], METHODS = ['Chuyển khoản ngân hàng', 'Thẻ tín dụng', 'Paypal', 'Khác'], REFUNDS = ['Trong 7 ngày', 'Trong 14 ngày', 'Trong 30 ngày'];
const HUY0 = { free: 'yes', deadline: DEADLINES[1], fee: FEES[0], prepay: 'no', when: 'before', method: '', refund: '' };
const lc = s => s.charAt(0).toLowerCase() + s.slice(1), anyTime = h => h.free === 'yes' && h.deadline === 'mọi lúc';
const huyLines = h => [
  [h.free === 'yes' ? (anyTime(h) ? 'Khách có thể hủy miễn phí bất cứ lúc nào.' : `Khách có thể hủy miễn phí ${h.deadline}.`) : 'Không có thời hạn hủy miễn phí.',
    ...(anyTime(h) ? [] : [`Khách phải trả ${lc(h.fee)} nếu hủy ${h.free === 'yes' ? 'sau ' + h.deadline.replace(/^đến /, '') : 'đặt phòng'}.`, `Nếu khách không đến, họ phải trả ${lc(h.fee)}.`])],
  h.prepay === 'yes' ? [`Thu tiền trước${h.free === 'yes' && !anyTime(h) ? (h.when === 'before' ? ' trước khi hết hạn hủy miễn phí' : ' sau khi hết hạn hủy miễn phí') : ''}.`, ...(h.method ? [`Nhận thanh toán bằng: ${h.method}.`] : []), ...(h.refund ? [`Hoàn tiền khi hủy: ${lc(h.refund)}.`] : [])] : ['Không cần trả trước.']];
const Q = ({ children }) => <div className="font-semibold text-sm mb-1.5">{children}</div>;
const Opts = ({ v, set, list }) => <div className="space-y-1">{list.map(([k, l]) => <label key={k} className="flex items-center gap-2.5 py-1 text-sm cursor-pointer"><input type="radio" checked={v === k} onChange={() => set(k)} />{l}</label>)}</div>;
const Pick = ({ v, set, list, ph }) => <select className="field !w-72 max-md:!w-full" value={v} onChange={e => set(e.target.value)}>{ph && <option value="">{ph}</option>}{list.map(x => <option key={x}>{x}</option>)}</select>;

function Timeline({ h }) {
  const free = h.free === 'yes', pts = [['Sau khi đặt', free ? '✓ Miễn phí hủy' : 'Không hủy miễn phí: khách trả ' + lc(h.fee), free],
    ...(free && !anyTime(h) ? [[h.deadline.replace(/^đến/, 'Đến'), 'Nếu khách hủy, Quý vị sẽ thu chi phí hủy trực tiếp từ khách']] : []),
    ['Ngày nhận phòng', anyTime(h) ? 'Khách có thể hủy miễn phí bất cứ lúc nào.' : 'Trong trường hợp vắng mặt, Quý vị sẽ thu phí vắng mặt trực tiếp từ khách']];
  return <div className="rounded-lg border border-slate-200 p-4"><div className="font-semibold mb-3">Tóm tắt về mốc thời gian</div><ol className="border-l-2 border-slate-200 ml-1.5 space-y-4">{pts.map(([t, d, ok]) => <li key={t} className="relative pl-5"><span className="absolute -left-[7px] top-1 w-3 h-3 rounded-full bg-white border-2 border-ink" /><div className="font-semibold text-sm">{t}</div><div className={'text-sm ' + (ok ? 'text-emerald-700' : 'text-slate-500')}>{d}</div></li>)}</ol></div>;
}

function CancelWizard({ init, onSave, onClose }) {
  const [step, setStep] = useState(1), [h, setH] = useState(init), set = p => setH(o => ({ ...o, ...p })), [c, p] = huyLines(h), free = h.free === 'yes';
  const foot = <>{step < 3 ? <Btn onClick={() => setStep(step + 1)}>Tiếp tục</Btn> : <Btn onClick={() => onSave(h)}>Lưu</Btn>}{step > 1 && <Btn kind="ghost" onClick={() => setStep(step - 1)}>Quay lại</Btn>}<div className="flex-1" /><Btn kind="ghost" onClick={onClose}>Hủy</Btn></>;
  const Sec = ({ t, to, lines }) => <div className="py-4 border-b last:border-0 border-slate-100"><div className="flex items-center justify-between"><b className="text-sm">{t}</b><button type="button" className="inline-flex items-center gap-1 text-brand-dark text-sm hover:underline" onClick={() => setStep(to)}><Pencil className="w-3.5 h-3.5" />Chỉnh sửa</button></div><ul className="list-disc pl-5 mt-2 space-y-1 text-sm">{lines.map(l => <li key={l}>{l}</li>)}</ul></div>;
  return <Shell steps={['Tùy chọn hủy', 'Trả trước', 'Xem lại & lưu']} step={step} setStep={setStep} onClose={onClose} foot={foot}>
    {step === 1 && <><h3 className="font-serif font-bold text-lg">Tùy chọn hủy</h3>
      <div><Q>Có thời gian cho khách hủy miễn phí không?</Q><Opts v={h.free} set={v => set({ free: v })} list={[['yes', 'Có hủy miễn phí'], ['no', 'Không có thời hạn hủy miễn phí']]} /></div>
      {free && <div><Q>Khách có thể hủy đặt phòng miễn phí bao lâu trước khi tới nơi?</Q><Pick v={h.deadline} set={v => set({ deadline: v })} list={DEADLINES} /></div>}
      {!anyTime(h) && <div><Q>{free ? `Khách phải trả bao nhiêu khi hủy đặt phòng sau ${h.deadline.replace(/^đến /, '')}?` : 'Khách phải trả bao nhiêu khi hủy đặt phòng?'}</Q><Pick v={h.fee} set={v => set({ fee: v })} list={FEES} /></div>}
      <div><Q>Phí vắng mặt nếu khách không đến:</Q><div className="text-sm">{anyTime(h) ? 'Miễn phí' : h.fee}</div></div><Timeline h={h} /></>}
    {step === 2 && <><h3 className="font-serif font-bold text-lg">Tùy chọn trả trước</h3>
      <div><Q>Quý vị có muốn thu tiền của khách trước khi họ đến không?</Q><Opts v={h.prepay} set={v => set({ prepay: v })} list={[['yes', 'Có'], ['no', 'Không']]} /></div>
      {h.prepay === 'yes' && <>{free && !anyTime(h) && <div><Q>Quý vị muốn thu khoản thanh toán trước khi nào?</Q><Opts v={h.when} set={v => set({ when: v })} list={[['before', 'Trước khi hết hạn hủy đặt phòng miễn phí'], ['after', 'Sau khi hết hạn hủy đặt phòng miễn phí']]} /></div>}
        <div><Q>Quý vị sẽ nhận thanh toán trước bằng cách nào? <span className="font-normal text-slate-500">(không bắt buộc)</span></Q><Pick v={h.method} set={v => set({ method: v })} list={METHODS} ph="Chọn một lựa chọn" /></div>
        <div><Q>Trong trường hợp hủy phòng, chỗ nghỉ sẽ mất bao lâu để hoàn tiền lại? <span className="font-normal text-slate-500">(không bắt buộc)</span></Q><Pick v={h.refund} set={v => set({ refund: v })} list={REFUNDS} ph="Chọn một khoảng thời gian" /></div></>}
      <Timeline h={h} /></>}
    {step === 3 && <><h3 className="font-serif font-bold text-lg">Xem lại và lưu</h3><div className="rounded-lg border border-slate-200 px-4"><Sec t="Tóm tắt về hủy đặt phòng" to={1} lines={c} /><Sec t="Tóm tắt chính sách thanh toán trước" to={2} lines={p} /></div><Timeline h={h} /></>}
  </Shell>;
}

export function CancelPolicy({ value, onChange }) {
  const [wz, setWz] = useState(false), lines = value ? huyLines(value).flat() : [];
  return <div className="rounded-lg border border-slate-200 p-4"><div className="flex items-center justify-between gap-3"><div className="font-semibold text-sm">Chính sách hủy phòng và thanh toán trước</div>
    <button type="button" onClick={() => setWz(true)} className="inline-flex items-center gap-1.5 text-brand-dark text-sm font-medium hover:underline shrink-0">{value ? <><Pencil className="w-3.5 h-3.5" />Chỉnh sửa</> : <><Plus className="w-4 h-4" />Thiết lập</>}</button></div>
    {value ? <ul className="list-disc pl-5 mt-2 space-y-1 text-sm">{lines.map(l => <li key={l}>{l}</li>)}</ul> : <p className="mt-1 text-sm text-slate-400">Chưa thiết lập chính sách hủy phòng cho giá Booking Engine.</p>}
    {wz && <CancelWizard init={value || HUY0} onSave={v => { onChange(v); setWz(false); toast('Đã lưu chính sách hủy'); }} onClose={() => setWz(false)} />}</div>;
}
