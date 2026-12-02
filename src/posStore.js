import { useSyncExternalStore } from 'react';

// Khoản bán hàng tại quầy được "ghi vào đặt phòng" — Lễ tân đọc để cộng vào dư nợ của đơn, trả khi checkout
// ponytail: lưu trong bộ nhớ (mất khi tải lại trang); thay bằng API khi có PMS
let charges = [];
const subs = new Set();
export const addCharge = c => { charges = [...charges, c]; subs.forEach(f => f()); };
export const useCharges = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => charges);
