import { useState } from 'react';
import { money } from '../store.jsx';
import { useFin } from '../finStore.js';
import { Btn, Card, ask, toast } from '../ui.jsx';

// Màn của quản lý: xem yêu cầu kết toán quỹ do lễ tân gửi và xác nhận đã nhận tiền.
// ponytail: chưa có backend xác thực nên chỉ yêu cầu nhập mật khẩu (≥6 ký tự); nối API kiểm tra mật khẩu thật khi có
export default function Settlements() {
  const [fin, set] = useFin(), [pw, setPw] = useState({}), list = [...(fin.settles || [])].reverse();
  const ok = async k => { if ((pw[k.id] || '').length < 6) return toast(`${k.to} cần nhập mật khẩu để xác thực`, true);
    if (!(await ask(`${k.to} xác nhận đã nhận ${money(k.amount)}đ?`, { title: 'Xác nhận kết toán', ok: 'Xác nhận' }))) return;
    set(f => ({ ...f, settles: f.settles.map(x => x.id === k.id ? { ...x, status: 'Đã xác nhận', confirmAt: new Date().toLocaleString('vi-VN'), after: f.shifts.length } : x) })); toast('Đã xác nhận kết toán, quỹ được trừ'); };
  return <Card className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b bg-slate-50/60 text-left">{['Yêu cầu lúc', 'Người gửi', 'Quản lý nhận', 'Hình thức', 'Số tiền', 'Trạng thái / Xác thực'].map((h, i) => <th key={h} className={`px-4 py-3.5 font-semibold text-slate-700 whitespace-nowrap ${i === 4 ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
    <tbody>{list.map(k => <tr key={k.id} className="border-b last:border-0"><td className="px-4 py-3 whitespace-nowrap">{k.at}</td><td className="px-4">{k.by}</td><td className="px-4 font-medium">{k.to}</td><td className="px-4">{k.method || 'Tiền mặt'}{k.note && <div className="text-xs text-slate-400">{k.note}</div>}</td><td className="px-4 text-right font-semibold">{money(k.amount)}đ</td>
      <td className="px-4 py-2">{k.status === 'Đã xác nhận' ? <span className="text-emerald-700"><b>Đã xác nhận</b> · {k.confirmAt}</span>
        : <div className="flex items-center gap-2"><input type="password" autoComplete="off" className="field !h-10 !w-56" placeholder={`Mật khẩu của ${k.to}`} value={pw[k.id] || ''} onChange={e => setPw({ ...pw, [k.id]: e.target.value })} /><Btn onClick={() => ok(k)}>Xác nhận đã nhận</Btn></div>}</td></tr>)}
      {!list.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-400">Chưa có yêu cầu kết toán</td></tr>}</tbody></table></Card>;
}
