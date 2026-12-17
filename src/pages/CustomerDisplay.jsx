import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { CheckCircle2, Maximize2 } from 'lucide-react';
import { watchCustomer } from '../customerDisplay.js';
import { vnd } from './FinanceFunds.jsx';

// Màn hình hướng về khách: mở ở cửa sổ riêng, kéo sang màn hình ngoài rồi bấm toàn màn hình
export default function CustomerDisplay() {
  const [m, setM] = useState({ t: 'idle' }), [img, setImg] = useState(''), [fs, setFs] = useState(false);
  useEffect(() => watchCustomer(setM), []);
  useEffect(() => { if (m.t === 'pay') QRCode.toDataURL(m.qr, { width: 720, margin: 1 }).then(setImg); }, [m.qr]);
  useEffect(() => { if (m.t !== 'done') return; const id = setTimeout(() => setM({ t: 'idle' }), 8000); return () => clearTimeout(id); }, [m.t]);
  useEffect(() => { const f = () => setFs(!!document.fullscreenElement); document.addEventListener('fullscreenchange', f); return () => document.removeEventListener('fullscreenchange', f); }, []);
  return <div className="min-h-screen grid place-items-center bg-gradient-to-br from-[#13264a] to-[#0b1630] text-white p-6">
    {!fs && <button type="button" title="Toàn màn hình" onClick={() => document.documentElement.requestFullscreen?.()} className="fixed top-4 right-4 inline-flex items-center gap-2 rounded-lg bg-white/10 hover:bg-white/20 px-3.5 py-2 text-sm"><Maximize2 className="w-4 h-4" />Toàn màn hình</button>}
    {m.t === 'pay' ? <div className="text-center w-full max-w-[640px]">
      <div className="text-xl text-slate-300">Quý khách vui lòng quét mã để thanh toán</div>
      <div className="mt-2 text-6xl max-md:text-4xl font-bold tracking-tight text-emerald-400">{vnd(m.amount)}</div>
      <div className="mt-6 mx-auto w-[min(70vh,86vw)] max-w-full rounded-3xl bg-white p-4 shadow-2xl">{img && <img src={img} alt="Mã QR thanh toán" className="w-full h-auto" />}</div>
      <div className="mt-5 text-slate-300">{m.bank} · {m.acct}</div><div className="text-slate-400 text-sm mt-1">Nội dung: <b className="text-white">{m.content}</b></div></div>
    : m.t === 'done' ? <div className="text-center"><CheckCircle2 className="w-28 h-28 mx-auto text-emerald-400" /><div className="mt-6 text-5xl font-bold">Cảm ơn quý khách</div><div className="mt-3 text-xl text-slate-300">Thanh toán thành công</div></div>
    : <div className="text-center"><div className="text-6xl max-md:text-4xl font-bold">Xin chào quý khách</div><div className="mt-4 text-xl text-slate-300">Chào mừng bạn đến với khách sạn</div></div>}</div>;
}
