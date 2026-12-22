import { lazy, Suspense, useState, useEffect } from 'react';
import { Link, NavLink, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { CalendarCheck, Map as MapIcon, Users, BedDouble, UtensilsCrossed, ShoppingCart, ClipboardList, BarChart3, LayoutDashboard, Wallet, Receipt, HandCoins, Handshake, Crown, SlidersHorizontal, Package, PanelLeft, Search, Bell, LogOut, UserRound, BellRing, Building2, CalendarDays, ChevronDown, ChevronRight, Inbox, Link2, TrendingUp, Lock, ShieldCheck, Mail, FileText, Gift, CreditCard } from 'lucide-react';
import { DBProvider, useDB } from './store.jsx';
import HelpChat from './HelpChat.jsx';
import { PLAN_IDS, PLAN_NAMES, setPlan, usePlan } from './planStore.js';
import { Toaster, MobileDatePicker, MobileSelectSheet, Soon, ask, toast } from './ui.jsx';
import { SettingsLayout as SL, SettingsSoon, PMS_SET, MAP, SETTINGS_PATHS } from './pages/Settings.jsx';
import Upgrade, { promoName, slugOf } from './pages/Upgrade.jsx';

// tách code theo trang: chỉ tải trang khi mở, bundle đầu nhỏ hơn nên vào hệ thống nhanh
const L = (load, name) => lazy(() => load().then(m => ({ default: m[name] })));
const Overview = lazy(() => import('./pages/Overview.jsx'));
const HoursSettings = lazy(() => import('./pages/HoursSettings.jsx'));
const PrintSettings = lazy(() => import('./pages/PrintSettings.jsx'));
const TaxSettings = lazy(() => import('./pages/TaxSettings.jsx'));
const RoomMap = L(() => import('./pages/RoomMapSettings.jsx'), 'RoomMap');
const Sources = L(() => import('./pages/RoomMapSettings.jsx'), 'Sources');
const Segments = L(() => import('./pages/RoomMapSettings.jsx'), 'Segments');
const Tiers = L(() => import('./pages/RoomMapSettings.jsx'), 'Tiers');
const Sales = L(() => import('./pages/Calendar.jsx'), 'Sales');
const Bulk = L(() => import('./pages/Calendar.jsx'), 'Bulk');
const Sync = lazy(() => import('./pages/Sync.jsx'));
const Booking = lazy(() => import('./pages/Booking.jsx'));
const Promotions = lazy(() => import('./pages/Promotions.jsx'));
const Plans = lazy(() => import('./pages/Plans.jsx'));
const Rates = L(() => import('./pages/PmsPages.jsx'), 'Rates');
const QrPay = L(() => import('./pages/PmsPages.jsx'), 'QrPay');
const ImportData = L(() => import('./pages/PmsPages.jsx'), 'ImportData');
const Services = L(() => import('./pages/PmsPages.jsx'), 'Services');
const Invoices = L(() => import('./pages/FinancePages.jsx'), 'Invoices');
const CashFlow = lazy(() => import('./pages/CashFlow.jsx'));
const CashConfig = L(() => import('./pages/FinanceCash.jsx'), 'CashConfig');
const Debts = lazy(() => import('./pages/Debts.jsx'));
const ShiftManage = lazy(() => import('./pages/ShiftManage.jsx'));
const StayNotice = lazy(() => import('./pages/StayNotice.jsx'));
const Approvals = lazy(() => import('./pages/RoomMaint.jsx'));
const PlanCheckout = lazy(() => import('./pages/PlanCheckout.jsx'));
const GeneralStats = L(() => import('./pages/StatsPages.jsx'), 'GeneralStats');
const OpsStats = L(() => import('./pages/StatsPages.jsx'), 'OpsStats');
const Revenue = L(() => import('./pages/RevenuePages.jsx'), 'Revenue');
const Reports = L(() => import('./pages/RevenuePages.jsx'), 'Reports');
const Bookings = L(() => import('./pages/PmsLists.jsx'), 'Bookings');
const Guests = L(() => import('./pages/PmsLists.jsx'), 'Guests');
const Housekeeping = lazy(() => import('./pages/Housekeeping.jsx'));
const FrontDesk = lazy(() => import('./pages/FrontDesk.jsx'));
const FnB = lazy(() => import('./pages/FnB.jsx'));
const StockConfig = L(() => import('./pages/Warehouse.jsx'), 'StockConfig');
const StockOps = L(() => import('./pages/Warehouse.jsx'), 'StockOps');
const Purchasing = lazy(() => import('./pages/Purchasing.jsx'));
const PosInvoice = L(() => import('./pages/SalesPages.jsx'), 'PosInvoice');
const Campaigns = L(() => import('./pages/SalesPages.jsx'), 'Campaigns');
const SmtpConfig = L(() => import('./pages/SalesPages.jsx'), 'SmtpConfig');
const EmailHistory = lazy(() => import('./pages/EmailHistory.jsx'));
const Smart = L(() => import('./pages/Revenue.jsx'), 'Smart');
const Dynamic = L(() => import('./pages/Revenue.jsx'), 'Dynamic');
const DynamicForm = L(() => import('./pages/Revenue.jsx'), 'DynamicForm');
const Account = L(() => import('./pages/Config.jsx'), 'Account');
const Hotel = L(() => import('./pages/Config.jsx'), 'Hotel');
const Rooms = L(() => import('./pages/Config.jsx'), 'Rooms');
const RoomForm = L(() => import('./pages/Config.jsx'), 'RoomForm');
const Policies = L(() => import('./pages/Config.jsx'), 'Policies');
const PolicyForm = L(() => import('./pages/Config.jsx'), 'PolicyForm');

const sub = (p, a) => a.map(t => [t, p + '/' + t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z]+/g, '-').replace(/-$/, '')]);
const PMS_OPS = sub('/pms', ['Front desk', 'Sơ đồ phòng', 'Đặt phòng', 'Quản lý khách', 'Buồng phòng', 'Nhà hàng', 'Quản lý kho', 'Bán hàng tại quầy']),
  FIN_T = sub('/pms/tai-chinh', ['Hóa đơn', 'Quản lý dòng tiền', 'Quản lý công nợ']), FIN_A = sub('/pms/phan-tich', ['Thống kê chung', 'Thống kê vận hành', 'Doanh thu', 'Báo cáo']), SHIFT = ['/pms/ban-giao-ca'], STOCK = sub('/pms/quan-ly-kho', ['Cấu hình kho', 'Quản lý kho', 'Quản lý mua hàng']),
  SALES = [['Tạo hóa đơn', '/pms/ban-hang/tao-hoa-don'], ['Tiếp thị Email', [['Chiến dịch Email', '/pms/ban-hang/email/chien-dich'], ['Lịch sử', '/pms/ban-hang/email/lich-su'], ['Cấu hình', '/pms/ban-hang/email/cau-hinh']]]];
const leaves = x => x.flatMap(k => Array.isArray(k[1]) ? leaves(k[1]) : [k[1]]);
// Navbar 3 phần: mở (Tổng quan) · thân (PMS + CMS) · kết (Cấu hình)
const NAV = [
  [null, [['Tổng quan', LayoutDashboard, '/overview']]],
  ['PMS - VẬN HÀNH', [['Lễ tân', CalendarCheck, PMS_OPS[0][1]], ['Sơ đồ phòng', MapIcon, PMS_OPS[1][1]], ['Đặt phòng', ClipboardList, PMS_OPS[2][1]], ['Quản lý khách', Users, PMS_OPS[3][1]], ['Quản lý khuyến mãi', Gift, '/pms/khuyen-mai'], ['Thông báo lưu trú', FileText, '/pms/thong-bao-luu-tru'], ['Buồng phòng', BedDouble, PMS_OPS[4][1]], ['Duyệt yêu cầu', ShieldCheck, '/pms/duyet-yeu-cau'], ['Nhà hàng', UtensilsCrossed, PMS_OPS[5][1]], ['Quản lý kho', Package, STOCK], ['Bán hàng tại quầy', ShoppingCart, SALES[0][1]]]],
  ['TÀI CHÍNH', [['Hóa đơn', Receipt, FIN_T[0][1]], ['Quản lý dòng tiền', Wallet, FIN_T[1][1]], ['Quản lý công nợ', HandCoins, FIN_T[2][1]], ['Quản lý bàn giao ca', Handshake, '/pms/quan-ly-ca'], ['Bellhop Payment', CreditCard, '/pms/tai-chinh/payment'], ['Bellhop Invoice', FileText, '/pms/tai-chinh/bellhop-invoice']]],
  ['PHÂN TÍCH', [['Phân tích', BarChart3, FIN_A]]],
  ['BELLHOP EXTRANET', [['Lịch phòng', CalendarDays, [['Bán phòng', '/sales'], ['Cập nhật hàng loạt', '/bulk']]],
    ['Đặt phòng OTA', Inbox, '/booking'], ['Đồng bộ', Link2, '/sync'],
    ['Công cụ tối ưu doanh thu', TrendingUp, [['Chính sách giá', '/policies'], ['Giá Liên Kết', '/smart'], ['Giá thông minh', '/dynamic']]], ['Tiếp thị Email', Mail, SALES[1][1]]]],
  ['CẤU HÌNH', [['Cấu hình chung', SlidersHorizontal, '/hotel', SETTINGS_PATHS], ["Gói dịch vụ", Package, "/plans"]], true]
];

// gói tối thiểu (0 Miễn phí · 1 Cơ bản · 2 Nâng cao · 3 Chuyên nghiệp) để dùng từng mục; mục không có tên ở đây dùng được ở mọi gói
const MIN = { 'BELLHOP EXTRANET': 2, 'Nhà hàng': 2, 'Quản lý mua hàng': 1, 'Thông báo lưu trú': 1, 'Duyệt yêu cầu': 1, 'Phân tích': 2, 'Hóa đơn': 1, 'Quản lý công nợ': 1, 'Giá thông minh': 3, 'Quản lý khuyến mãi': 2, 'Bellhop Payment': 2, 'Bellhop Invoice': 2, 'Tiếp thị Email': 2, 'Lịch phòng': 2, 'Đặt phòng OTA': 2, 'Đồng bộ': 2, 'Công cụ tối ưu doanh thu': 2 };
// mọi mục thuộc BELLHOP EXTRANET (bị khoá) dùng chung một trang giới thiệu
const EXTRANET = NAV.find(g => g[0] === 'BELLHOP EXTRANET')[1].map(i => i[0]), upg = n => `/upgrade/${slugOf(EXTRANET.includes(n) ? 'BELLHOP EXTRANET' : n)}`;
// MIN áp dụng cho cả mục lớn lẫn mục con (vd. Tài chính → Hóa đơn)
const walk = (n, t) => [...(MIN[n] != null ? [[Array.isArray(t) ? leaves(t) : [t], MIN[n]]] : []), ...(Array.isArray(t) ? t.flatMap(([n2, t2]) => walk(n2, t2)) : [])],
  MIN_PATHS = NAV.flatMap(([, items]) => items.flatMap(i => walk(i[0], i[2]))), minOf = p => Math.max(0, ...MIN_PATHS.filter(([ls]) => ls.some(l => p === l || p.startsWith(l + '/'))).map(x => x[1]));

// Sidebar: gói chưa có Extranet thì gộp cả nhóm BELLHOP EXTRANET thành 1 mục dẫn tới trang giới thiệu
function Sidebar({ open }) {
  const { pathname } = useLocation(), { db } = useDB(), pi = PLAN_IDS.indexOf(usePlan()), lk = n => (MIN[n] ?? 0) > pi, okLeaves = x => x.flatMap(([n, to]) => lk(n) ? [] : Array.isArray(to) ? okLeaves(to) : [to]), act = p => pathname === p || pathname.startsWith(p + '/'), [ex, setEx] = useState({}), isO = (k, d) => ex[k] ?? d, tg = (e, k, d) => { e.preventDefault(); setEx({ ...ex, [k]: !isO(k, d) }); };
  return <aside className={`${open ? 'w-[264px]' : 'lg:w-[68px]'} max-lg:w-[264px] max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-50 max-lg:transition-transform ${open ? '' : 'max-lg:-translate-x-full'} shrink-0 bg-navy-900 text-slate-300 flex flex-col sticky top-0 h-screen overflow-y-auto overflow-x-hidden no-sb`}>
    <div className={`py-4 whitespace-nowrap text-white text-xl font-bold flex items-center gap-2.5 ${open ? "px-5" : "lg:justify-center lg:px-0 px-5"}`}><span className="w-8 h-8 rounded-lg bg-white grid place-items-center text-navy-900"><BellRing className="w-5 h-5" strokeWidth={2.2} /></span>{open && ' bellhop'}</div>
    <nav className={`${open ? "px-2.5" : "lg:px-2"} flex-1 flex flex-col`}>{NAV.map(([l0, it0, end]) => [l0, l0 === 'BELLHOP EXTRANET' && it0.every(i => lk(i[0])) ? [['BELLHOP EXTRANET', Link2, '/upgrade/bellhop-extranet']] : it0, end]).map(([lbl, items, end]) => <div key={lbl || 'top'} className={`space-y-0.5 ${end ? 'mt-auto pt-3 pb-3 border-t border-white/10' : 'mb-3'}`}>
      {open && lbl && !end && lbl.toLowerCase() !== items[0][0].toLowerCase() && <div className="px-3 pt-1 pb-1 text-[11px] font-semibold tracking-widest text-slate-300">{lbl}</div>}
      {[...items].sort((a, b) => lk(a[0]) - lk(b[0])).map(([t, Icon, x, m]) => { // mục dùng được (sáng) lên trước, mục bị khoá theo gói xuống sau
      const kids = Array.isArray(x), on = kids ? leaves(x).some(act) : (m || [x]).some(act), exp = kids && isO(t, on);
      if (x === '/plans') return <NavLink key={t} title="Gói dịch vụ — mở khoá thêm tính năng" to={x} className={`relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm overflow-hidden ${open ? '' : 'lg:justify-center lg:px-0 lg:py-3'} ${on ? 'bg-amber-400 text-navy-900 shadow-lg' : 'bg-gradient-to-r from-amber-400/25 via-orange-400/10 to-transparent text-amber-100 ring-1 ring-amber-300/40 hover:from-amber-400/40'}`}>
        <span className="relative shrink-0"><Crown className={`w-[18px] h-[18px] ${on ? '' : 'text-amber-300'}`} /><span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-300 animate-ping" /><span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-300" /></span>
        {open && <><span className="flex-1 min-w-0 leading-tight"><b className="block truncate font-semibold">{t}</b><span className={`block truncate text-[11px] ${on ? 'text-navy-900/80' : 'text-amber-200'}`}>Mở khoá thêm tính năng</span></span><span className={`shrink-0 rounded-full text-[10px] font-bold px-2 py-0.5 ${on ? 'bg-navy-900 text-amber-300' : 'bg-amber-400 text-navy-900'}`}>Nâng cấp</span></>}</NavLink>;
      if ((MIN[t] ?? 0) > pi) return <NavLink key={t} title={`Cần gói ${PLAN_NAMES[PLAN_IDS[MIN[t]]]} trở lên`} to={upg(t)} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-500 hover:bg-navy-800 ${open ? '' : 'lg:justify-center lg:px-0 lg:py-3'}`}><Icon className="w-[18px] h-[18px]" />{open && <><span className="flex-1 truncate whitespace-nowrap">{t}</span><Lock className="w-3.5 h-3.5" /></>}</NavLink>;
      return <div key={t}>
        <NavLink title={t} to={kids ? okLeaves(x)[0] ?? leaves(x)[0] : x} onClick={e => kids && open && tg(e, t, on)} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm ${open ? "" : "lg:justify-center lg:px-0 lg:py-3"} ${on ? 'bg-navy-700 text-white font-semibold' : 'hover:bg-navy-800'}`}>
          <Icon className="w-[18px] h-[18px]" />{open && <span className="flex-1 truncate whitespace-nowrap">{t}</span>}{open && kids && (exp ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />)}</NavLink>
        {open && kids && exp && <div className="ml-5 border-l border-white/10 pl-2.5 space-y-0.5 mt-1">{[...x].sort((a, b) => lk(a[0]) - lk(b[0])).map(([n, to]) => lk(n) ? <NavLink key={n} to={upg(n)} title={`Cần gói ${PLAN_NAMES[PLAN_IDS[MIN[n]]]} trở lên`} className="flex items-center gap-2 whitespace-nowrap px-3 py-2 rounded-lg text-sm text-slate-500 hover:bg-navy-800"><span className="flex-1 truncate">{n}</span><Lock className="w-3.5 h-3.5" /></NavLink> : Array.isArray(to) ? <div key={n}><NavLink to={leaves(to)[0]} onClick={e => tg(e, n, leaves(to).some(act))} className={`flex items-center whitespace-nowrap px-3 py-2 rounded-lg text-sm ${leaves(to).some(act) ? 'text-white font-semibold' : 'text-slate-300 hover:text-white'}`}><span className="flex-1 truncate">{n}</span>{isO(n, leaves(to).some(act)) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}</NavLink>
          {isO(n, leaves(to).some(act)) && <div className="ml-3 border-l border-white/10 pl-2 space-y-0.5 mt-0.5">{to.map(([n2, t2]) => <NavLink key={t2} to={t2} className={`block truncate whitespace-nowrap px-3 py-2 rounded-lg text-sm ${act(t2) ? 'text-white font-semibold' : 'text-slate-300 hover:text-white'}`}>{n2}</NavLink>)}</div>}</div>
          : <NavLink key={to} to={to} className={`block truncate whitespace-nowrap px-3 py-2 rounded-lg text-sm ${act(to) ? 'text-white font-semibold' : 'text-slate-300 hover:text-white'}`}>{n}</NavLink>)}</div>}</div>; })}</div>)}</nav>
  </aside>;
}

// ponytail: danh sách mẫu, chỉ đổi tên hiển thị; nối API nhiều khách sạn khi có backend
const MORE_HOTELS = ['Bellhop Riverside Đà Nẵng', 'Bellhop Old Quarter Hà Nội', 'Bellhop Beach Resort Nha Trang', 'Bellhop Central Sài Gòn', 'Bellhop Garden Đà Lạt', 'Bellhop Bay View Phú Quốc'];
const noAccent = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

function HotelPicker() {
  const { db } = useDB(), [cur, setCur] = useState(''), [q, setQ] = useState(''), [open, setOpen] = useState(false);
  const list = [db.hotel.ten_khach_san, ...MORE_HOTELS].filter(Boolean), sel = cur || list[0] || '—', shown = list.filter(h => noAccent(h).includes(noAccent(q)));
  const pick = h => { setCur(h); setQ(''); setOpen(false); };
  // desktop: dropdown dưới nút; mobile: drawer trượt từ dưới lên
  return <div className="relative shrink-0">
    <button type="button" title="Chọn khách sạn" onClick={() => setOpen(!open)} className="flex items-center gap-2 h-9 shrink-0 pl-3 pr-2 max-md:px-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-[13px] font-semibold text-ink max-w-[220px] sm:max-w-[300px]"><Building2 className="w-4 h-4 text-slate-400 shrink-0" /><span className="truncate max-md:hidden">{sel}</span><ChevronDown className="w-4 h-4 text-slate-400 shrink-0 max-md:hidden" /></button>
    {open && <><div className="fixed inset-0 z-[60] max-md:bg-black/40 max-md:anim-fade" onClick={() => setOpen(false)} />
      <div className="z-[61] md:absolute md:left-0 md:mt-2 md:w-80 md:rounded-xl md:border md:border-slate-200 md:bg-white md:shadow-xl max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:rounded-t-2xl max-md:bg-white max-md:shadow-2xl max-md:anim-rise max-md:pb-5">
        <div className="md:hidden mx-auto mt-2 mb-3 h-1 w-10 rounded-full bg-slate-200" /><div className="md:hidden px-4 pb-2 font-semibold text-ink">Chọn khách sạn</div>
        <div className="p-2 md:border-b relative"><Search className="w-4 h-4 text-slate-400 absolute left-5 top-1/2 -translate-y-1/2" /><input autoFocus={window.innerWidth >= 768} value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm tên khách sạn..." className="w-full h-10 md:h-9 pl-8 pr-3 rounded-lg border border-slate-200 text-sm outline-none focus:border-navy-700" /></div>
        <div className="max-h-64 max-md:max-h-[55vh] overflow-y-auto py-1">{shown.map(h => <button key={h} type="button" onClick={() => pick(h)} className={`w-full text-left px-4 py-2.5 md:py-2 text-sm hover:bg-slate-50 ${h === sel ? 'font-semibold text-ink bg-slate-50' : 'text-slate-700'}`}>{h}</button>)}
          {!shown.length && <p className="px-4 py-6 text-center text-sm text-slate-400">Không tìm thấy khách sạn</p>}</div></div></>}</div>;
}

// Tạm thời: chuyển nhanh giữa 4 gói để xem hệ thống thay đổi theo gói
function PlanSwitch() {
  const cur = usePlan();
  return <div title="Tạm thời: chuyển gói để xem hệ thống theo từng gói" className="inline-flex shrink-0 bg-slate-100 rounded-lg p-0.5 text-[13px] max-md:text-xs">{PLAN_IDS.map(id => <button key={id} type="button" onClick={() => setPlan(id)} className={`px-3 max-md:px-2 h-8 rounded-md whitespace-nowrap ${cur === id ? 'bg-white text-ink font-semibold shadow-sm' : 'text-slate-500 hover:text-ink'}`}>{PLAN_NAMES[id]}</button>)}</div>;
}

// Tên mục đang mở theo menu (mục con nếu có) để hiện ở thanh trên cùng
const act = (pn, p) => pn === p || pn.startsWith(p + '/'),
  pageName = pn => { if (pn.startsWith('/upgrade/')) return promoName(pn.slice(9)) || ''; for (const [, items] of NAV) for (const [t, , x, m] of items) { if (Array.isArray(x)) { for (const [n, to] of x) if (Array.isArray(to) ? leaves(to).some(l => act(pn, l)) : act(pn, to)) return n; } else if ((m || [x]).some(l => act(pn, l))) return t; } return ''; };

function Header({ onToggle }) {
  const { pathname } = useLocation(), { db } = useDB(), name = db.account.ho_va_ten || '', ini = (name || 'NN').split(' ').map(w => w[0]).slice(-2).join('').toUpperCase();
  return <header className="sticky top-0 z-40 h-14 shrink-0 bg-white border-b border-slate-200 px-4 max-md:px-3 flex items-center gap-3 max-md:gap-2">
    <button type="button" title="Đóng/mở menu" onClick={onToggle} className="p-1.5 rounded text-slate-500 hover:text-ink hover:bg-slate-100"><PanelLeft className="w-5 h-5" /></button>
    <h1 className="font-semibold text-ink text-base truncate">{pageName(pathname)}</h1><div className="flex-1" />
    <PlanSwitch />
    <HotelPicker />
    <details className="relative shrink-0"><summary title="Thông báo" className="list-none cursor-pointer w-9 h-9 grid place-items-center rounded-full text-slate-500 hover:bg-slate-100"><Bell className="w-5 h-5" /></summary>
      <div className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-xl border border-slate-200 bg-white shadow-xl"><div className="px-4 py-3 border-b font-semibold text-ink">Thông báo</div><p className="px-4 py-6 text-center text-sm text-slate-400">Chưa có thông báo mới</p></div></details>
    <details className="relative" onBlur={e => !e.currentTarget.contains(e.relatedTarget) && (e.currentTarget.open = false)}>
      <summary title="Tài khoản" className="list-none cursor-pointer flex items-center gap-2.5 pl-3 border-l border-slate-200 hover:opacity-80"><div className="w-8 h-8 rounded-full bg-ink text-white grid place-items-center text-xs font-bold">{ini}</div>
        <div className="leading-tight text-[13px] hidden sm:block"><div className="font-semibold text-ink">{name}</div><div className="text-xs text-slate-500">Chủ khách sạn</div></div><ChevronDown className="w-4 h-4 text-slate-400" /></summary>
      <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white shadow-xl py-1.5 text-sm" onClick={e => e.currentTarget.parentNode.open = false}>
        <div className="flex items-center gap-3 px-4 py-3"><div className="w-10 h-10 rounded-lg bg-ink text-white grid place-items-center font-bold">{ini}</div><div className="min-w-0"><div className="font-bold text-ink truncate">{name}</div><div className="text-xs text-slate-500 truncate">{db.account.email}</div></div></div>
        <div className="border-t my-1" />
        {[['/account', UserRound, 'Thông tin tài khoản']].map(([to, I, l]) => <Link key={to} to={to} className="flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50"><I className="w-4 h-4 text-slate-500" />{l}</Link>)}
        <div className="border-t my-1" />
        <button type="button" className="w-full text-left flex items-center gap-2.5 px-4 py-2 hover:bg-slate-50" onClick={async () => { if (await ask('Bạn muốn đăng xuất khỏi Bellhop?', { title: 'Đăng xuất?', ok: 'Đăng xuất' })) toast('Chưa có hệ thống đăng nhập nên chưa đăng xuất được', true); }}><LogOut className="w-4 h-4 text-slate-500" />Đăng xuất</button></div></details>
  </header>;
}

export default function App() {
  const { pathname } = useLocation(), [open, setOpen] = useState(() => window.innerWidth >= 1280), plan = usePlan(), locked = minOf(pathname) > PLAN_IDS.indexOf(plan);
  useEffect(() => { if (window.innerWidth < 1024) setOpen(false); }, [pathname]);
  return <DBProvider>
    <div className="flex min-h-screen"><Sidebar open={open} />{open && <div className="lg:hidden fixed inset-0 z-40 bg-slate-900/40" onClick={() => setOpen(false)} />}
      <div className="flex-1 min-w-0 flex flex-col"><Header onToggle={() => setOpen(o => !o)} /><main className="flex-1 min-w-0 p-3 sm:p-4 lg:p-3 pb-24 sm:pb-24 lg:pb-24"><div key={pathname} className="anim-rise">{locked ? <Navigate to="/plans" replace /> : <Suspense fallback={null}><Routes>
        <Route path="/" element={<Navigate to="/overview" replace />} />
        <Route path="/overview" element={<Overview />} /><Route path="/upgrade/:slug" element={<Upgrade min={MIN} />} /><Route path="/plans" element={<Plans />} /><Route path="/plans/checkout/:id" element={<PlanCheckout />} /><Route path="/roles" element={<SettingsSoon t="Phân quyền" />} />
        {PMS_SET.slice(1).map(([t, to]) => <Route key={to} path={to} element={to.endsWith('/gio') ? <SL><HoursSettings /></SL> : to.endsWith('/ty-gia') ? <SL><Rates /></SL> : to.endsWith('/qrcode') ? <SL><QrPay /></SL> : to.endsWith('/import') ? <SL><ImportData /></SL> : to.endsWith('/dich-vu') ? <SL><Services /></SL> : to.endsWith('/thu-chi') ? <SL><CashConfig /></SL> : to.endsWith('/may-in') ? <SL><PrintSettings /></SL> : to.endsWith('/thue-phi') ? <SL><TaxSettings /></SL> : <SettingsSoon t={t} />} />)}
        {MAP.map(([, to], i) => <Route key={to} path={to} element={<SL>{[<RoomMap sub="info" />, <Sources />, <Segments />, <Tiers />][i]}</SL>} />)}<Route path="/settings/pms/so-do-phong" element={<Navigate to={MAP[0][1]} replace />} /><Route path="/settings" element={<Navigate to="/hotel" replace />} />
        {PMS_OPS.filter((_, i) => ![0, 1, 2, 3, 4, 5, 6, 7].includes(i)).map(([t, to]) => <Route key={to} path={to} element={<Soon t={t} />} />)}
        <Route path={FIN_T[0][1]} element={<Invoices />} /><Route path={FIN_T[1][1]} element={<CashFlow />} /><Route path={FIN_T[2][1]} element={<Debts />} /><Route path="/pms/quan-ly-ca" element={<ShiftManage />} /><Route path="/pms/duyet-yeu-cau" element={<Approvals />} /><Route path="/pms/thong-bao-luu-tru" element={<StayNotice />} /><Route path={PMS_OPS[0][1]} element={<FrontDesk />} /><Route path={PMS_OPS[1][1]} element={<FrontDesk start="cal" rooms />} /><Route path={PMS_OPS[2][1]} element={<Bookings />} /><Route path={PMS_OPS[4][1]} element={<Housekeeping />} /><Route path={PMS_OPS[5][1]} element={<FnB />} /><Route path={PMS_OPS[6][1]} element={<Navigate to={STOCK[0][1]} replace />} /><Route path={PMS_OPS[7][1]} element={<Navigate to={SALES[0][1]} replace />} /><Route path={SALES[0][1]} element={<PosInvoice />} /><Route path={SALES[1][1][0][1]} element={<Campaigns />} /><Route path={SALES[1][1][1][1]} element={<EmailHistory />} /><Route path={SALES[1][1][2][1]} element={<SmtpConfig />} /><Route path={STOCK[0][1]} element={<StockConfig />} /><Route path={STOCK[1][1]} element={<StockOps />} /><Route path={STOCK[2][1]} element={<Purchasing />} /><Route path={PMS_OPS[3][1]} element={<Guests />} /><Route path={SHIFT[0]} element={<FrontDesk start="shift" />} /><Route path={FIN_A[0][1]} element={<GeneralStats />} /><Route path={FIN_A[1][1]} element={<OpsStats />} /><Route path={FIN_A[2][1]} element={<Revenue />} /><Route path={FIN_A[3][1]} element={<Reports />} />
        <Route path="/sales" element={<Sales />} /><Route path="/bulk" element={<Bulk />} />
        <Route path="/booking" element={<Booking />} /><Route path="/sync" element={<Sync />} />
        <Route path="/smart" element={<Smart />} /><Route path="/pms/khuyen-mai" element={<Promotions />} />{[['Bellhop Payment', '/pms/tai-chinh/payment'], ['Bellhop Invoice', '/pms/tai-chinh/bellhop-invoice']].map(([t, to]) => <Route key={to} path={to} element={<Soon t={t} />} />)}
        <Route path="/dynamic" element={<Dynamic />} /><Route path="/dynamic/new" element={<DynamicForm />} /><Route path="/dynamic/edit/:id" element={<DynamicForm />} />
        <Route path="/account" element={<Account />} /><Route path="/hotel" element={<SL><Hotel /></SL>} />
        <Route path="/rooms" element={<SL><Rooms /></SL>} /><Route path="/rooms/new" element={<RoomForm />} /><Route path="/rooms/edit/:id" element={<RoomForm />} />
        <Route path="/policies" element={<Policies />} /><Route path="/policies/new" element={<PolicyForm />} /><Route path="/policies/edit/:id" element={<PolicyForm />} />
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Routes></Suspense>}</div></main></div></div>
    <Toaster /><MobileDatePicker /><MobileSelectSheet /><HelpChat />
  </DBProvider>;
}
