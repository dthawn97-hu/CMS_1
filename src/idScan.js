// Quét giấy tờ: ưu tiên mã QR trên CCCD gắn chip (đủ họ tên, ngày sinh, giới tính, thường trú — chính xác tuyệt đối), không có QR thì OCR chữ.
// Địa chỉ trước sáp nhập (63 tỉnh, có cấp huyện) được quy về địa giới mới (34 tỉnh, bỏ cấp huyện) từ 01/07/2025.
// ponytail: quy đổi chính xác cấp TỈNH; cấp PHƯỜNG/XÃ chưa có bảng ánh xạ ~10.000 đơn vị nên giữ tên cũ để lễ tân đối chiếu — thêm bảng xã khi có dữ liệu chính thức
const key = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/^(tinh|thanh pho|tp\.?)\s+/, '').replace(/[^a-z0-9]+/g, ' ').trim();
const MERGE = { 'Tuyên Quang': ['Hà Giang'], 'Lào Cai': ['Yên Bái'], 'Thái Nguyên': ['Bắc Kạn'], 'Phú Thọ': ['Vĩnh Phúc', 'Hòa Bình'], 'Bắc Ninh': ['Bắc Giang'], 'Hưng Yên': ['Thái Bình'], 'Hải Phòng': ['Hải Dương'], 'Ninh Bình': ['Hà Nam', 'Nam Định'], 'Quảng Trị': ['Quảng Bình'], 'Đà Nẵng': ['Quảng Nam'], 'Quảng Ngãi': ['Kon Tum'], 'Gia Lai': ['Bình Định'], 'Khánh Hòa': ['Ninh Thuận'], 'Lâm Đồng': ['Đắk Nông', 'Bình Thuận'], 'Đắk Lắk': ['Phú Yên'], 'TP. Hồ Chí Minh': ['Bình Dương', 'Bà Rịa - Vũng Tàu'], 'Đồng Nai': ['Bình Phước'], 'Tây Ninh': ['Long An'], 'Cần Thơ': ['Sóc Trăng', 'Hậu Giang'], 'Vĩnh Long': ['Bến Tre', 'Trà Vinh'], 'Đồng Tháp': ['Tiền Giang'], 'Cà Mau': ['Bạc Liêu'], 'An Giang': ['Kiên Giang'] };
const KEEP = ['Hà Nội', 'Huế', 'Lai Châu', 'Điện Biên', 'Sơn La', 'Lạng Sơn', 'Quảng Ninh', 'Thanh Hóa', 'Nghệ An', 'Hà Tĩnh', 'Cao Bằng'];
const P = {}; KEEP.forEach(n => { P[key(n)] = n; }); Object.entries(MERGE).forEach(([n, o]) => { P[key(n)] = n; o.forEach(x => { P[key(x)] = n; }); });
P[key('Hồ Chí Minh')] = P[key('Sài Gòn')] = 'TP. Hồ Chí Minh'; P[key('Thừa Thiên Huế')] = 'Huế'; P[key('Bà Rịa Vũng Tàu')] = 'TP. Hồ Chí Minh';
const DIST = /^(huyện|quận|thị xã|thành phố|tp\.?|thị xã)\s/i;
// "Thôn 3, Xã Tân Lập, Huyện Đắk Mil, Tỉnh Đắk Nông" → { prov: 'Lâm Đồng', ward: 'Xã Tân Lập', addr: 'Thôn 3', old: true }
export const newAddress = raw => {
  const p = String(raw || '').split(',').map(s => s.trim()).filter(Boolean); if (!p.length) return {};
  const prov = P[key(p.pop())]; if (!prov) return { addr: raw, prov: '' };
  const hadDist = p.length && DIST.test(p[p.length - 1]); if (hadDist) p.pop();
  const ward = p.length && /^(xã|phường|thị trấn|đặc khu)\s/i.test(p[p.length - 1]) ? p.pop() : '';
  return { prov, ward, addr: p.join(', '), old: hadDist, oldAddr: raw }; };
const date = s => /^\d{8}$/.test(s) ? `${s.slice(4)}-${s.slice(2, 4)}-${s.slice(0, 2)}` : '';
// QR CCCD: số CCCD|CMND cũ|Họ tên|ddMMyyyy|Giới tính|Địa chỉ thường trú|ddMMyyyy cấp
export const parseQr = t => { const f = t.split('|'); if (f.length < 6 || !/^\d{12}$/.test(f[0])) return null;
  return { docType: 'CCCD', docNo: f[0], nat: 'Việt Nam', name: f[2], dob: date(f[3]), sex: /^n[uữ]/i.test(f[4]) ? 'F - Nữ' : 'M - Nam', ...newAddress(f[5]) }; };
export const parseText = t => {
  const u = t.toUpperCase(), out = {}, num = u.replace(/[OD](?=\d)|(?<=\d)[OD]/g, '0'), n12 = num.match(/\b\d{12}\b/), n9 = num.match(/\b\d{9}\b/), pp = u.match(/\b[A-Z]\d{7,8}\b/);
  if (n12) Object.assign(out, { docType: 'CCCD', docNo: n12[0], nat: 'Việt Nam' });
  else if (/CĂN CƯỚC|CAN CUOC/.test(u) && n9) Object.assign(out, { docType: 'CCCD', docNo: n9[0], nat: 'Việt Nam' });
  else if (n9 && /CHỨNG MINH|CHUNG MINH/.test(u)) Object.assign(out, { docType: 'CMND', docNo: n9[0], nat: 'Việt Nam' });
  else if (pp && /PASSPORT|HỘ CHIẾU|P</.test(u)) Object.assign(out, { docType: 'Hộ chiếu', docNo: pp[0] });
  else if (n9) Object.assign(out, { docType: 'CMND', docNo: n9[0], nat: 'Việt Nam' });
  const all = [...t.matchAll(/(\d{2})[\/.\-\s](\d{2})[\/.\-\s](\d{4})/g)], m = t.match(/(?:sinh|birth)[^\d]{0,30}(\d{2})[\/.\-\s](\d{2})[\/.\-\s](\d{4})/i) || all[0];
  if (m && +m[2] >= 1 && +m[2] <= 12 && +m[1] >= 1 && +m[1] <= 31) out.dob = `${m[3]}-${m[2]}-${m[1]}`;
  const nm = t.match(/(?:Họ và tên|Full name)[^\n:]*[:\s]*\n?\s*([A-ZÀ-Ỵ][A-ZÀ-Ỵ ]{3,})/); if (nm) out.name = nm[1].trim();
  if (/giới tính[^\n]{0,12}\bnữ\b/i.test(t)) out.sex = 'F - Nữ'; else if (/giới tính[^\n]{0,12}\bnam\b/i.test(t)) out.sex = 'M - Nam';
  const ad = t.match(/(?:thường trú|residence)[^\n]*\n?([^\n]*\n?[^\n]*)/i); if (ad && ad[1].trim()) Object.assign(out, newAddress(ad[1].replace(/\s*\n\s*/g, ', ').replace(/^[:\s,]+/, '')));
  return out; };
const qr = async file => { const { default: jsQR } = await import('jsqr'), bmp = await createImageBitmap(file);
  for (const w of [1600, 1000, 2400]) { const k = Math.min(1, w / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height), r = jsQR(d.data, d.width, d.height, { inversionAttempts: 'attemptBoth' }); const o = r && parseQr(r.data); if (o) return o; }
  return null; };
export const scanId = async file => (await qr(file).catch(() => null)) || parseText((await (await import('tesseract.js')).recognize(file, 'vie+eng')).data.text);
