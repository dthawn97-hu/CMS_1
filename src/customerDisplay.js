// Màn hình phụ cho khách (QR thanh toán): lễ tân mở cửa sổ /man-hinh-khach, kéo sang màn hình ngoài; hai cửa sổ nói chuyện qua BroadcastChannel (cùng trình duyệt, không qua server).
// ponytail: chỉ chạy cùng một trình duyệt/máy lễ tân; màn hình khách là thiết bị khác (tablet) thì cần kênh realtime phía server
const CH = 'bellhop-customer-display', has = typeof BroadcastChannel !== 'undefined';
let bc, last = { t: 'idle' };
export const pushCustomer = p => { if (!has) return; last = p; if (!bc) { bc = new BroadcastChannel(CH); bc.onmessage = e => e.data?.t === 'hello' && bc.postMessage(last); } bc.postMessage(p); }; // màn hình mới mở sẽ "hello" để nhận lại trạng thái gần nhất
export const watchCustomer = fn => { if (!has) return () => {}; const b = new BroadcastChannel(CH); b.onmessage = e => e.data?.t !== 'hello' && fn(e.data); b.postMessage({ t: 'hello' }); return () => b.close(); };
export const openCustomer = () => window.open(`${location.origin}${location.pathname}#/man-hinh-khach`, 'bellhop-customer', 'popup,width=900,height=720');

// VietQR (NAPAS 247): QR động theo số tiền + nội dung chuyển khoản
const BINS = [['vietcombank', '970436'], ['vietinbank', '970415'], ['viettinbank', '970415'], ['bidv', '970418'], ['agribank', '970405'], ['techcombank', '970407'], ['acb', '970416'], ['vpbank', '970432'], ['tpbank', '970423'], ['sacombank', '970403'], ['abbank', '970425'], ['vib', '970441'], ['hdbank', '970437'], ['ocb', '970448'], ['msb', '970426'], ['shb', '970443'], ['seabank', '970440'], ['eximbank', '970431'], ['mbbank', '970422'], ['mb', '970422']];
export const binOf = name => (BINS.find(([k]) => String(name).toLowerCase().replace(/\s/g, '').includes(k)) || [])[1];
const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v, crc = s => { let c = 0xFFFF; for (const ch of s) { c ^= ch.charCodeAt(0) << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); };
export const ascii = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9 ._-]/g, '');
export const vietQr = ({ bin, acct, amount, content }) => { const b = tlv('00', '01') + tlv('01', '12') + tlv('38', tlv('00', 'A000000727') + tlv('01', tlv('00', bin) + tlv('01', acct)) + tlv('02', 'QRIBFTTA')) + tlv('53', '704') + (amount > 0 ? tlv('54', String(Math.round(amount))) : '') + tlv('58', 'VN') + tlv('62', tlv('08', ascii(content).slice(0, 25))) + '6304'; return b + crc(b); };
