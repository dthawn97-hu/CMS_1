import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Monitor } from 'lucide-react';
import { useFin } from '../finStore.js';
import { binOf, openCustomer, pushCustomer, vietQr } from '../customerDisplay.js';
import { vnd } from './FinanceFunds.jsx';

// QR VietQR động (số tiền + nội dung) — hiện xem trước cho lễ tân và đẩy sang màn hình phụ của khách, lễ tân không phải cầm điện thoại khách hay chiếm màn hình mình
export default function QrShare({ amount, content, onPaid }) {
  const [fin] = useFin(), banks = fin.banks.filter(b => binOf(b.bank)), [i, setI] = useState(0), bk = banks[i] || banks[0], [img, setImg] = useState('');
  const qr = bk && amount > 0 ? vietQr({ bin: binOf(bk.bank), acct: bk.no, amount, content }) : '';
  useEffect(() => { if (!qr) { setImg(''); return pushCustomer({ t: 'idle' }); } QRCode.toDataURL(qr, { width: 360, margin: 1 }).then(setImg); pushCustomer({ t: 'pay', qr, amount, content, bank: bk.bank, acct: bk.no }); }, [qr]);
  useEffect(() => () => pushCustomer({ t: 'idle' }), []);
  if (!bk) return <p className="rounded-lg border p-4 text-sm text-slate-500">Chưa có tài khoản ngân hàng hợp lệ — thêm tại Cài đặt → Thanh toán QRcode → Tài khoản ngân hàng.</p>;
  return <div className="rounded-lg border p-5 text-center text-sm">
    {img ? <img src={img} alt="Mã QR" className="w-40 h-40 mx-auto" /> : <div className="w-40 h-40 mx-auto grid place-items-center text-slate-400">Chưa có số tiền</div>}
    <div className="mt-3 font-semibold text-ink">{vnd(amount)}</div><div className="text-slate-500">Nội dung: {content}</div>
    {banks.length > 1 && <select className="field mt-3" value={i} onChange={e => setI(+e.target.value)}>{banks.map((b, k) => <option key={b.no} value={k}>{b.bank} · {b.no}</option>)}</select>}
    <div className="mt-4 flex gap-2 max-md:flex-col"><button type="button" className="flex-1 h-10 rounded-lg border bg-white font-medium inline-flex items-center justify-center gap-2 hover:bg-slate-50" onClick={openCustomer}><Monitor className="w-4 h-4" />Mở màn hình khách</button>
      {onPaid && <button type="button" disabled={!qr} className="flex-1 h-10 rounded-lg bg-ink text-white font-semibold disabled:opacity-40" onClick={() => { pushCustomer({ t: 'done' }); onPaid(); }}>Đã nhận tiền</button>}</div>
    <div className="text-xs text-slate-400 mt-2">Kéo cửa sổ khách sang màn hình ngoài, bấm “Toàn màn hình”. QR tự cập nhật theo số tiền.</div></div>;
}
