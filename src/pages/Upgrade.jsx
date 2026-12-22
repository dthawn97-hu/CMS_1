import { lazy, Suspense, useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight, BarChart3, Check, Clock, Crown, FileText, Link2, Lock, Package, ShieldCheck, Sparkles, UtensilsCrossed, Wallet, Zap, TrendingUp, Gift, CreditCard } from 'lucide-react';
import { PLAN_IDS, PLAN_NAMES, usePlan } from '../planStore.js';

// Trang giới thiệu tính năng đang bị khoá theo gói: bấm mục khoá ở menu sẽ vào đây, nút nâng cấp dẫn sang /plans
// ponytail: nội dung quảng bá viết tay tại đây, đổi chữ/thêm mục khi có nội dung marketing chính thức
export const slugOf = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// [icon, tagline, mô tả, chức năng, lợi ích, phù hợp với]
const PROMO = {
  'BELLHOP EXTRANET': [Link2, 'Bán phòng đa kênh, đồng bộ hai chiều, tối ưu doanh thu', 'Toàn bộ bộ công cụ quản lý kênh bán trực tuyến: lịch phòng, đặt phòng OTA, đồng bộ CMS, tối ưu doanh thu và tiếp thị email. Có đầy đủ ở gói Nâng cao.',
    [['Lịch phòng', 'Bán phòng, cập nhật giá và tồn theo ngày, sửa hàng loạt'], ['Đặt phòng OTA', 'Mọi đơn từ Booking.com, Agoda, Trip.com… về một danh sách'], ['Đồng bộ', 'Kết nối kênh OTA, Booking Engine, đồng bộ hai chiều, chống overbooking'], ['Công cụ tối ưu doanh thu', 'Chính sách giá, giá liên kết, giá thông minh'], ['Tiếp thị Email', 'Chiến dịch email tự động theo hành trình của khách'], ['Dữ liệu tài chính OTA', 'Hoa hồng, thuế, thực nhận của từng đơn từ kênh']],
    [['Bán đa kênh không rối', 'Giá, tồn và đơn của mọi kênh nằm ở một nơi, không phải mở từng extranet.'], ['Không bán trùng phòng', 'Tồn phòng luôn khớp giữa các kênh, giảm nguy cơ overbooking.'], ['Tăng doanh thu, giữ khách quay lại', 'Giá thông minh theo nhu cầu và email tự động sau mỗi chuyến đi.']], ['Khách sạn bán qua OTA', 'Khách sạn bán đa kênh', 'Chuỗi khách sạn', 'Bộ phận kinh doanh']],
  'Nhà hàng': [UtensilsCrossed, 'Vận hành nhà hàng, quán cà phê ngay trong hệ thống khách sạn', 'Quản lý bàn, gọi món và thanh toán trên cùng một nền tảng với phòng, không cần thêm phần mềm riêng.',
    [['Sơ đồ bàn trực quan', 'Theo dõi bàn trống, đang gọi, đang dọn theo thời gian thực'], ['Đơn hàng theo bàn', 'Thêm bớt món, đổi trạng thái đơn nhanh trên một màn hình'], ['Thực đơn linh hoạt', 'Nhóm món, giá bán, bật tắt món theo từng ca'], ['Thanh toán & VAT', 'Chọn nhanh hoặc nhập VAT, nhiều hình thức thanh toán'], ['Doanh thu nhà hàng', 'Tính chung vào báo cáo doanh thu theo nguồn của khách sạn']],
    [['Phục vụ nhanh hơn', 'Nhân viên thấy ngay bàn nào đang chờ món, bàn nào cần dọn.'], ['Ít nhầm lẫn khi tính tiền', 'Đơn gắn với bàn, thanh toán và VAT rõ ràng ngay trên đơn.'], ['Thấy toàn bộ doanh thu', 'Doanh thu nhà hàng nằm cạnh doanh thu phòng, không phải gộp tay.']], ['Nhà hàng khách sạn', 'Quán cà phê', 'Bữa sáng buffet', 'Bar & lounge']],
  'Quản lý kho': [Package, 'Kiểm soát vật tư, hàng hoá và nhà cung cấp', 'Biết rõ còn bao nhiêu, nhập xuất lúc nào, đang nợ nhà cung cấp bao nhiêu.',
    [['Nhiều kho', 'Quản lý kho tổng, kho buồng phòng, kho nhà hàng'], ['Nhập, xuất, chuyển kho', 'Mọi biến động đều có phiếu và có lịch sử'], ['Kiểm kê & tồn kho', 'Đối soát tồn thực tế với tồn hệ thống'], ['Báo hàng & đặt hàng', 'Tạo đơn gửi nhà cung cấp, theo dõi nhập hàng'], ['Công nợ nhà cung cấp', 'Theo dõi khoản phải trả và lập phiếu thanh toán']],
    [['Không thất thoát âm thầm', 'Mỗi lần nhập xuất đều để lại dấu vết, kiểm kê thấy ngay chênh lệch.'], ['Đặt hàng đúng lúc', 'Cảnh báo tồn thấp để không hết hàng giữa ca.'], ['Rõ ràng với nhà cung cấp', 'Biết đang nợ bao nhiêu, đến hạn khi nào.']], ['Vật tư buồng phòng', 'Hàng minibar', 'Nguyên liệu bếp', 'Văn phòng phẩm']],
  'Phân tích': [BarChart3, 'Hiểu khách sạn đang vận hành tốt hay chưa', 'Số liệu công suất, giá bán và doanh thu được gom sẵn để ra quyết định nhanh.',
    [['Thống kê chung', 'Tổng quan hoạt động và hiệu suất theo kỳ'], ['Thống kê vận hành', 'Công suất phòng, giá trung bình (ADR) theo ngày'], ['Doanh thu', 'So sánh kỳ này với kỳ trước, theo kênh và theo nguồn'], ['Báo cáo', 'Kiểm toán đêm, hoá đơn điện tử, công nợ OTA']],
    [['Quyết định bằng số liệu', 'Biết ngày nào đông, nguồn nào mang lại nhiều doanh thu nhất.'], ['Không mất công làm báo cáo', 'Số liệu được tổng hợp tự động từ dữ liệu vận hành hằng ngày.'], ['So sánh kỳ dễ dàng', 'Xem ngay tăng hay giảm so với tuần, tháng, năm trước.']], ['Chủ khách sạn', 'Quản lý vận hành', 'Kế toán', 'Bộ phận kinh doanh']],
  'Hóa đơn': [FileText, 'Phát hành và quản lý hoá đơn gọn gàng', 'Tập trung hoá đơn của khách sạn, phát hành hoá đơn điện tử đúng quy định.',
    [['Danh sách hoá đơn', 'Tìm, lọc và xem lại hoá đơn đã lập'], ['Hoá đơn điện tử', 'Phát hành, gửi khách và quản lý theo quy định thuế'], ['Gắn với thanh toán', 'Hoá đơn khớp với thu chi và đặt phòng']],
    [['Đúng quy định thuế', 'Phát hành hoá đơn điện tử ngay trong hệ thống.'], ['Tra cứu trong vài giây', 'Tìm lại hoá đơn của khách bất kỳ lúc nào.'], ['Khớp với sổ thu chi', 'Giảm sai lệch giữa hoá đơn và dòng tiền.']], ['Kế toán', 'Lễ tân', 'Khách đoàn, công ty']],
  'Quản lý công nợ': [Wallet, 'Không bỏ sót khoản phải thu, phải trả', 'Theo dõi công nợ với khách, công ty và nhà cung cấp theo hạn thanh toán.',
    [['Phải thu từ khách', 'Công nợ đoàn, công ty, OTA chưa chuyển về'], ['Phải trả nhà cung cấp', 'Biết khoản nào đến hạn trong tuần này'], ['Ghi nhận thanh toán', 'Trả từng phần, lưu lịch sử đầy đủ']],
    [['Không quên khoản đến hạn', 'Nhìn một màn hình là biết khoản nào cần thu, cần trả.'], ['Thu tiền nhanh hơn', 'Có danh sách rõ ràng để nhắc khách, công ty đúng hạn.'], ['Lịch sử minh bạch', 'Mỗi lần thanh toán từng phần đều được ghi lại.']], ['Khách đoàn', 'Công ty du lịch', 'Nhà cung cấp']],
};
PROMO['Quản lý mua hàng'] = PROMO['Quản lý kho'];
// các mục khoá lẻ ngoài nhóm Extranet có trang giới thiệu riêng
const more = (n, p) => { PROMO[n] = p; };
more('Giá thông minh', [TrendingUp, 'Tự tăng giảm giá theo nhu cầu để bán đúng giá, đúng lúc', 'Đặt quy tắc một lần, hệ thống tự điều chỉnh giá phòng theo công suất, ngày trong tuần và mùa cao điểm. Có từ gói Chuyên nghiệp.',
  [['Quy tắc theo công suất', 'Tăng giá khi gần kín phòng, giảm khi vắng'], ['Theo ngày & mùa', 'Cuối tuần, lễ, mùa cao điểm có mức giá riêng'], ['Giới hạn giá sàn / trần', 'Không bao giờ bán ngoài khoảng bạn đặt'], ['Đồng bộ ra kênh bán', 'Giá mới được đẩy tới các kênh OTA']],
  [['Bán đúng giá', 'Không bỏ lỡ doanh thu vào những ngày đông khách.'], ['Đỡ việc thủ công', 'Không phải sửa giá từng ngày, từng kênh.'], ['Kiểm soát được rủi ro', 'Giá sàn và giá trần giữ giá luôn trong khoảng cho phép.']], ['Khách sạn bán qua OTA', 'Khách sạn công suất biến động', 'Bộ phận kinh doanh']]);
more('Thông báo lưu trú', [FileText, 'Khai báo lưu trú gọn, đúng quy định', 'Tổng hợp khách đang lưu trú và xuất danh sách để khai báo với cơ quan quản lý. Có từ gói Cơ bản.',
  [['Danh sách khách lưu trú', 'Mọi khách đang ở và sắp đến, kèm giấy tờ'], ['Tìm và lọc nhanh', 'Theo tên, số giấy tờ, SĐT, số phòng'], ['Xuất danh sách', 'Xuất file để khai báo lưu trú']],
  [['Không sót khách', 'Danh sách lấy tự động từ lúc check-in.'], ['Tiết kiệm thời gian', 'Không phải gõ lại thông tin từng khách.'], ['Đúng quy định', 'Dữ liệu giấy tờ đầy đủ, dễ đối chiếu.']], ['Khách sạn', 'Nhà nghỉ', 'Homestay']]);
more('Duyệt yêu cầu', [ShieldCheck, 'Mọi thay đổi nhạy cảm đều qua tay người có quyền', 'Hoàn tiền, huỷ, sửa giá và các yêu cầu cần phê duyệt được gom về một nơi để quản lý duyệt. Có từ gói Cơ bản.',
  [['Hàng chờ duyệt', 'Mọi yêu cầu đang chờ nằm cùng một danh sách'], ['Duyệt hoặc từ chối', 'Kèm lý do để lưu vết'], ['Lịch sử phê duyệt', 'Ai đề xuất, ai duyệt, lúc nào']],
  [['Kiểm soát chặt', 'Giảm sai sót và gian lận khi thao tác với tiền.'], ['Rõ trách nhiệm', 'Mỗi quyết định đều có người và thời gian.'], ['Xử lý nhanh', 'Quản lý duyệt ngay trên một màn hình.']], ['Chủ khách sạn', 'Quản lý ca', 'Kế toán']]);
more('Quản lý khuyến mãi', [Gift, 'Tạo ưu đãi, đo hiệu quả từng chương trình', 'Tạo mã khuyến mãi theo % hoặc số tiền, đặt thời gian áp dụng và xem đã có bao nhiêu lượt dùng. Có từ gói Nâng cao.',
  [['Mã khuyến mãi', 'Giảm theo % hoặc theo số tiền'], ['Thời gian áp dụng', 'Tự bật và tự hết hạn theo ngày'], ['Bật / tạm dừng', 'Dừng ngay khi không cần nữa'], ['Theo dõi lượt dùng', 'Biết chương trình nào hiệu quả']],
  [['Kéo khách đặt sớm', 'Ưu đãi đúng thời điểm vắng khách.'], ['Giữ khách quay lại', 'Mã riêng cho khách thân thiết.'], ['Đo được hiệu quả', 'Số lượt dùng cho từng chương trình.']], ['Khách sạn bán trực tiếp', 'Homestay', 'Bộ phận kinh doanh']]);
more('Bellhop Payment', [CreditCard, 'Nhận thanh toán online ngay trong hệ thống', 'Khách thanh toán qua cổng online, tiền được đối soát tự động với đặt phòng. Có từ gói Nâng cao.',
  [['Link thanh toán', 'Gửi cho khách qua tin nhắn hoặc email'], ['QR chuyển khoản', 'Hiển thị tại quầy hoặc trên màn hình khách'], ['Đối soát tự động', 'Giao dịch khớp với đặt phòng']],
  [['Thu tiền nhanh', 'Khách trả trước mà không cần đến quầy.'], ['Ít sai sót', 'Giao dịch tự khớp, không đối chiếu tay.'], ['Giảm no-show', 'Thu cọc trước khi khách đến.']], ['Khách sạn bán trực tiếp', 'Khách sạn thu cọc', 'Kế toán']]);
more('Bellhop Invoice', [FileText, 'Hoá đơn điện tử phát hành thẳng từ đặt phòng', 'Lập, phát hành và gửi hoá đơn điện tử cho khách mà không phải nhập lại thông tin. Có từ gói Nâng cao.',
  [['Lập từ đặt phòng', 'Tự điền thông tin khách và dịch vụ'], ['Phát hành điện tử', 'Đúng quy định thuế'], ['Gửi cho khách', 'Qua email, kèm file PDF'], ['Quản lý và huỷ / thay thế', 'Theo dõi trạng thái từng hoá đơn']],
  [['Không nhập lại', 'Dữ liệu lấy từ đặt phòng và folio.'], ['Đúng quy định', 'Tuân thủ quy định hoá đơn điện tử.'], ['Tra cứu nhanh', 'Tìm lại hoá đơn bất kỳ lúc nào.']], ['Kế toán', 'Lễ tân', 'Khách đoàn, công ty']]);
// bản xem trước màn thật (làm mờ, không bấm được) đặt ngay trong trang giới thiệu
// màn nhúng có thể khoá cuộn cả trang (vd. Lịch phòng) — đặt sau màn đó trong cùng Suspense để mở khoá lại
const Unlock = () => { useEffect(() => { document.documentElement.style.overflow = ''; }, []); return null; };
const pv = (load, n) => lazy(() => load().then(m => ({ default: n ? m[n] : m.default })));
const PREVIEW = { 'Quản lý khuyến mãi': pv(() => import('./Promotions.jsx')), 'BELLHOP EXTRANET': pv(() => import('./Calendar.jsx'), 'Sales'), 'Nhà hàng': pv(() => import('./FnB.jsx')), 'Quản lý kho': pv(() => import('./Warehouse.jsx'), 'StockOps'), 'Quản lý mua hàng': pv(() => import('./Purchasing.jsx')),
  'Phân tích': pv(() => import('./StatsPages.jsx'), 'GeneralStats'), 'Hóa đơn': pv(() => import('./FinancePages.jsx'), 'Invoices'), 'Quản lý công nợ': pv(() => import('./Debts.jsx')), 'Thông báo lưu trú': pv(() => import('./StayNotice.jsx')), 'Duyệt yêu cầu': pv(() => import('./RoomMaint.jsx')), 'Giá thông minh': pv(() => import('./Revenue.jsx'), 'Dynamic') };
export const promoName = slug => Object.keys(PROMO).find(n => slugOf(n) === slug);
const STEPS = [[Zap, 'Nâng cấp gói', 'Chọn gói phù hợp ở trang Gói dịch vụ.'], [Sparkles, 'Mở khoá ngay', 'Tính năng hiện trên menu, dùng được liền.'], [ShieldCheck, 'Dùng chung dữ liệu', 'Một gói dùng chung cho cả PMS và CMS.']];

export default function Upgrade({ min }) {
  const name = promoName(useParams().slug), cur = usePlan();
  if (!name) return <Navigate to="/plans" replace />;
  const [Icon, tagline, desc, feats, ben, use] = PROMO[name], need = min[name] ?? 1, plan = PLAN_NAMES[PLAN_IDS[need]] || 'Nâng cao', mine = PLAN_NAMES[cur];
  const Cta = ({ light }) => <div className="flex flex-wrap gap-3"><Link to={`/plans/checkout/${PLAN_IDS[need]}?y=1&r=10`} className={`h-12 px-6 rounded-xl inline-flex items-center gap-2 font-semibold ${light ? 'bg-amber-400 text-navy-900 hover:bg-amber-300' : 'bg-ink text-white hover:opacity-90'}`}>Nâng cấp lên gói {plan}<ArrowRight className="w-4 h-4" /></Link>
    <Link to="/plans" className={`h-12 px-6 rounded-xl inline-flex items-center font-semibold border ${light ? 'border-white/30 text-white hover:bg-white/10' : 'border-slate-300 text-ink hover:bg-slate-50'}`}>Tìm hiểu thêm</Link></div>;
  return <div>
    <div className="rounded-2xl bg-gradient-to-r from-navy-900 to-navy-700 text-white p-8 max-md:p-5 grid grid-cols-[1fr_320px] max-lg:grid-cols-1 gap-8 items-center">
      <div className="flex items-start gap-5 max-md:flex-col"><span className="w-14 h-14 shrink-0 rounded-2xl bg-white/10 grid place-items-center"><Icon className="w-7 h-7" /></span>
        <div className="min-w-0"><span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 text-navy-900 text-xs font-bold px-3 py-1"><Crown className="w-3.5 h-3.5" />Có từ gói {plan}</span>
          <h1 className="mt-3 text-3xl max-md:text-2xl font-bold">{name}</h1><p className="mt-2 text-lg text-white/90">{tagline}</p><p className="mt-2 text-white/70 max-w-2xl">{desc}</p><div className="mt-6"><Cta light /></div></div></div>
      <div className="rounded-xl bg-white/10 p-5 space-y-3 max-lg:hidden"><div className="text-xs font-semibold tracking-wide text-white/60">GÓI CỦA BẠN</div>
        <div className="flex items-center gap-3 rounded-lg bg-white/10 px-4 py-3"><Lock className="w-4 h-4 text-white/60 shrink-0" /><div className="flex-1 min-w-0"><div className="text-sm text-white/60">Đang dùng</div><div className="font-semibold">{mine}</div><div className="text-xs text-white/60 mt-0.5">Chưa có {name}</div></div></div>
        <div className="flex justify-center text-white/40"><ArrowRight className="w-4 h-4 rotate-90" /></div>
        <div className="flex items-center gap-3 rounded-lg bg-amber-400 text-navy-900 px-4 py-3"><Check className="w-4 h-4 shrink-0" /><div className="flex-1 min-w-0"><div className="text-sm opacity-70">Nâng cấp lên</div><div className="font-bold">{plan}</div><div className="text-xs font-semibold mt-0.5">Mở {name}</div></div></div></div></div>

    <h2 className="mt-8 mb-3 font-semibold text-ink text-lg">Bạn sẽ có gì khi mở khoá {name}</h2>
    <div className={`grid max-md:grid-cols-1 gap-4 ${feats.length % 3 === 0 ? 'grid-cols-3 max-lg:grid-cols-2' : feats.length === 5 ? 'grid-cols-6 max-lg:grid-cols-2' : 'grid-cols-2'}`}>{feats.map(([t, d]) => <div key={t} className={`rounded-xl border border-slate-200 bg-white p-5 ${feats.length === 5 ? 'lg:col-span-2 lg:[&:nth-child(n+4)]:col-span-3' : ''}`}><span className="w-8 h-8 rounded-lg bg-brand/10 text-brand-dark grid place-items-center"><Check className="w-4 h-4" /></span><div className="mt-3 font-semibold text-ink">{t}</div><div className="mt-1 text-sm text-slate-500">{d}</div></div>)}</div>

    {PREVIEW[name] && (() => { const Pv = PREVIEW[name]; return <><h2 className="mt-8 mb-3 font-semibold text-ink text-lg">Xem trước giao diện</h2>
      <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-4 max-h-[420px] overflow-hidden"><div aria-hidden className="pointer-events-none select-none opacity-70 blur-[1.5px]"><Suspense fallback={null}><Pv /><Unlock /></Suspense></div>
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-white via-white/90 to-transparent flex items-end justify-center pb-6"><Cta /></div></div></>; })()}


    <h2 className="mt-8 mb-3 font-semibold text-ink text-lg">Lợi ích cho khách sạn của bạn</h2>
    <div className="grid grid-cols-3 max-md:grid-cols-1 gap-4">{ben.map(([t, d], i) => <div key={t} className="rounded-xl bg-brand/5 border border-brand/20 p-5"><div className="text-3xl font-bold text-brand-dark/40">0{i + 1}</div><div className="mt-1 font-semibold text-ink">{t}</div><div className="mt-1 text-sm text-slate-600">{d}</div></div>)}</div>

    <div className="mt-8 grid grid-cols-[1fr_1fr] max-lg:grid-cols-1 gap-4">
      <div className="rounded-xl border border-slate-200 bg-white p-6"><h2 className="font-semibold text-ink text-lg">Phù hợp với</h2><div className="mt-3 flex flex-wrap gap-2">{use.map(u => <span key={u} className="px-3.5 py-1.5 rounded-full bg-slate-100 text-sm text-slate-700">{u}</span>)}</div></div>
      <div className="rounded-xl border border-slate-200 bg-white p-6"><h2 className="font-semibold text-ink text-lg flex items-center gap-2"><Clock className="w-4 h-4 text-slate-400" />Bắt đầu chỉ trong 3 bước</h2><ol className="mt-3 space-y-3">{STEPS.map(([I, t, d], i) => <li key={t} className="flex items-start gap-3"><span className="w-7 h-7 shrink-0 rounded-full bg-ink text-white text-sm font-semibold grid place-items-center">{i + 1}</span><div><div className="font-medium text-ink">{t}</div><div className="text-sm text-slate-500">{d}</div></div></li>)}</ol></div></div>

    <div className="mt-8 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-700 text-white p-6 flex items-center justify-between gap-4 max-md:flex-col max-md:items-start"><div><div className="text-lg font-semibold">Sẵn sàng dùng {name}?</div><div className="text-sm text-white/70">Nâng cấp lên gói {plan} để mở khoá ngay, dùng chung cho cả PMS và CMS.</div></div><Cta light /></div>
  </div>;
}
