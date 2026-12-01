import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bug, HelpCircle, LifeBuoy, MessageCircle, Send, X } from 'lucide-react';
import { toast } from './ui.jsx';

// ponytail: trợ giúp = tra từ khoá trong FAQ, ticket lưu localStorage (chưa có backend) — nối API/AI/hệ thống ticket thật khi có
const FAQ = [
  ['Tạo đặt phòng mới', 'tao dat phong booking them moi walk-in', 'Vào Lễ tân → Sơ đồ phòng, bấm "Tạo đặt phòng" (hoặc kéo chọn khoảng ngày trên dòng của phòng muốn đặt), điền thông tin khách rồi lưu.'],
  ['Xem lịch trước / sau', 'keo luot xem ngay thang tuan truoc sau lui', 'Ở Sơ đồ phòng, chuyển Ngày/Tuần/Tháng. Tuần xem thêm ±7 ngày, Tháng xem thêm ±15 ngày; dùng nút ‹ › hoặc ô chọn ngày để sang kỳ khác.'],
  ['Biết đơn đến từ kênh OTA nào', 'ota kenh booking agoda trip expedia airbnb traveloka logo nguon', 'Mỗi thanh đặt phòng có logo kênh ở đầu (Booking.com, Agoda, Trip.com, Expedia, Airbnb…). Rê chuột vào để xem chi tiết.'],
  ['Bàn giao ca', 'ban giao ca nguoi nhan ket ca chot ca', 'Vào Quản lý bàn giao ca → Bàn giao ca. Nhập tiền thực tế trong két, chia tiền (mục 7 + 8 phải bằng mục 6), chọn người nhận, rồi bấm "Bàn giao".'],
  ['Kết toán quỹ cho quản lý', 'ket toan quy so du quan ly', 'Ở trang Bàn giao ca, kéo xuống "Quỹ chờ kết toán", bấm "Kết toán", chọn quản lý nhận, số tiền và phương thức. Quản lý sẽ xác nhận ở tài khoản của họ.'],
  ['Đổi / gia hạn phòng', 'gia han doi phong keo dai chuyen phong', 'Chuột phải vào thanh đặt phòng để xem các thao tác (đổi phòng, gia hạn…). Với đơn trực tiếp có thể kéo mép phải của thanh để gia hạn.'],
  ['Đặt phòng bảo trì', 'bao tri sua chua khoa phong', 'Chuột phải vào ô trống của phòng trong Sơ đồ phòng → "Đặt bảo trì", chọn khoảng thời gian và lý do.'],
  ['Xem doanh thu', 'doanh thu bao cao revpar adr cong suat', 'Vào Phân tích → Doanh thu. Chọn "Từ ngày – Đến ngày" rồi bấm "Xem" (tối đa 62 ngày).'],
];
const flat = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
const answer = q => { const w = flat(q).split(/\W+/).filter(x => x.length > 1); let best = [0, null]; FAQ.forEach(f => { const k = flat(f[1] + ' ' + f[0]); const sc = w.filter(x => k.includes(x)).length; if (sc > best[0]) best = [sc, f]; }); return best[1]; };
const load = () => { try { return JSON.parse(localStorage.getItem('bh_tickets') || '[]'); } catch { return []; } };
const SEV = ['Thấp', 'Trung bình', 'Cao'];

export default function HelpChat() {
  const { pathname } = useLocation(), [open, setOpen] = useState(false), [tab, setTab] = useState('help'), [q, setQ] = useState(''),
    [msgs, setMsgs] = useState([{ bot: 1, t: 'Xin chào! Mình có thể hướng dẫn cách dùng phần mềm. Bạn cần hỗ trợ gì?' }]),
    [tk, setTk] = useState(load), [f, setF] = useState({ type: 'BUG', title: '', desc: '', sev: 'Trung bình' }), end = useRef(null);
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }); }, [msgs, tab, open]);
  const send = text => { text = text.trim(); if (!text) return; const a = answer(text); setQ('');
    setMsgs(m => [...m, { t: text }, a ? { bot: 1, t: a[2], title: a[0] } : { bot: 1, t: 'Mình chưa tìm thấy hướng dẫn phù hợp. Bạn có thể báo lỗi hoặc gửi góp ý để đội Bellhop hỗ trợ.', report: 1 }]); };
  const submit = e => { e.preventDefault(); if (f.title.trim().length < 5) return toast('Nhập tiêu đề (ít nhất 5 ký tự)', true);
    const n = tk.length + 1, t = { id: `${f.type}-${String(n).padStart(4, '0')}`, ...f, title: f.title.trim(), desc: f.desc.trim(), page: pathname, at: new Date().toLocaleString('vi-VN'), status: 'Mới' }, all = [t, ...tk];
    setTk(all); try { localStorage.setItem('bh_tickets', JSON.stringify(all)); } catch { /* bỏ qua */ }
    setF({ type: 'BUG', title: '', desc: '', sev: 'Trung bình' }); setTab('mine'); toast(`Đã gửi ${t.id} — đội Bellhop sẽ phản hồi sớm`); };
  const TABS = [['help', 'Hỏi đáp', HelpCircle], ['bug', 'Báo lỗi / Góp ý', Bug], ['mine', `Ticket (${tk.length})`, LifeBuoy]];
  return <div className="fixed right-5 bottom-5 max-md:right-3 max-md:bottom-3 z-[90] print:hidden">
    {open && <div role="dialog" aria-label="Trợ giúp Bellhop" className="mb-3 w-[380px] max-md:w-[calc(100vw-24px)] h-[540px] max-h-[calc(100vh-110px)] flex flex-col rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 bg-ink text-white"><LifeBuoy className="w-5 h-5 text-brand" /><div className="flex-1"><b className="block leading-tight">Trợ giúp Bellhop</b><span className="text-[11px] text-slate-300">Hỏi cách dùng · báo lỗi · góp ý</span></div><button type="button" aria-label="Đóng" onClick={() => setOpen(false)} className="w-8 h-8 grid place-items-center rounded-lg hover:bg-white/10"><X className="w-4 h-4" /></button></div>
      <div className="flex border-b text-xs">{TABS.map(([k, l, I]) => <button key={k} type="button" onClick={() => setTab(k)} className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 font-medium border-b-2 ${tab === k ? 'border-brand text-brand-dark' : 'border-transparent text-slate-500 hover:text-ink'}`}><I className="w-3.5 h-3.5" />{l}</button>)}</div>
      {tab === 'help' && <><div className="flex-1 overflow-auto p-4 space-y-2.5 text-sm bg-slate-50/50">{msgs.map((m, i) => <div key={i} className={m.bot ? '' : 'text-right'}><div className={`inline-block max-w-[88%] text-left rounded-xl px-3 py-2 ${m.bot ? 'bg-white border text-slate-700' : 'bg-ink text-white'}`}>{m.title && <b className="block text-ink mb-0.5">{m.title}</b>}{m.t}{m.report && <button type="button" onClick={() => { setF(x => ({ ...x, title: msgs[i - 1]?.t || '' })); setTab('bug'); }} className="block mt-2 text-brand-dark underline">Báo lỗi / gửi góp ý</button>}</div></div>)}
        {msgs.length < 2 && <div className="flex flex-wrap gap-1.5 pt-1">{FAQ.slice(0, 5).map(x => <button key={x[0]} type="button" onClick={() => send(x[0])} className="px-2.5 py-1 rounded-full border bg-white text-xs text-slate-600 hover:border-brand hover:text-brand-dark">{x[0]}</button>)}</div>}<div ref={end} /></div>
        <form className="flex gap-2 p-3 border-t" onSubmit={e => { e.preventDefault(); send(q); }}><input className="field" placeholder="Hỏi cách dùng phần mềm..." value={q} onChange={e => setQ(e.target.value)} /><button className="w-10 h-10 shrink-0 rounded-full bg-ink text-white grid place-items-center" aria-label="Gửi"><Send className="w-4 h-4" /></button></form></>}
      {tab === 'bug' && <form onSubmit={submit} className="flex-1 overflow-auto p-4 space-y-3 text-sm">
        <div className="inline-flex bg-slate-100 rounded-lg p-0.5">{[['BUG', 'Báo lỗi'], ['FB', 'Góp ý']].map(([k, l]) => <button key={k} type="button" onClick={() => setF({ ...f, type: k })} className={`px-3 py-1.5 rounded-md text-xs ${f.type === k ? 'bg-ink text-white font-semibold' : 'text-slate-600'}`}>{l}</button>)}</div>
        <label className="block"><span className="lbl">Tiêu đề *</span><input className="field" placeholder={f.type === 'BUG' ? 'VD: Không lưu được đặt phòng đoàn' : 'VD: Mong muốn thêm lọc theo kênh OTA'} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></label>
        <label className="block"><span className="lbl">{f.type === 'BUG' ? 'Các bước gây ra lỗi / điều bạn thấy' : 'Mô tả mong muốn'}</span><textarea rows={5} className="field" value={f.desc} onChange={e => setF({ ...f, desc: e.target.value })} /></label>
        {f.type === 'BUG' && <div><span className="lbl">Mức độ ảnh hưởng</span><div className="flex gap-1.5">{SEV.map(s => <button key={s} type="button" onClick={() => setF({ ...f, sev: s })} className={`flex-1 py-1.5 rounded-lg border text-xs ${f.sev === s ? 'border-brand bg-brand/10 text-brand-dark font-semibold' : 'text-slate-600'}`}>{s}</button>)}</div></div>}
        <p className="text-xs text-slate-400">Tự đính kèm trang đang mở: <b className="text-slate-500">{pathname}</b></p>
        <button className="w-full h-10 rounded-lg bg-ink text-white font-semibold">Gửi {f.type === 'BUG' ? 'ticket lỗi' : 'góp ý'}</button></form>}
      {tab === 'mine' && <div className="flex-1 overflow-auto p-4 space-y-2 text-sm">{tk.length ? tk.map(t => <div key={t.id} className="rounded-xl border p-3"><div className="flex items-center justify-between gap-2"><b className="text-ink">{t.id}</b><span className="px-2 py-0.5 rounded-full text-[11px] bg-amber-50 text-amber-700">{t.status}</span></div><div className="text-slate-700 mt-0.5">{t.title}</div><div className="text-[11px] text-slate-400 mt-1">{t.at} · {t.page}{t.type === 'BUG' ? ` · ${t.sev}` : ''}</div></div>) : <p className="text-center text-slate-400 py-10">Bạn chưa gửi ticket nào.</p>}</div>}
    </div>}
    <button type="button" aria-label={open ? 'Đóng trợ giúp' : 'Mở trợ giúp'} onClick={() => setOpen(!open)} className="ml-auto flex w-14 h-14 rounded-full bg-ink text-white shadow-xl items-center justify-center hover:scale-105 transition-transform motion-reduce:transition-none ring-4 ring-brand/30">{open ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}</button>
  </div>;
}
