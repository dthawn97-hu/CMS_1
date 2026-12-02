import { useSyncExternalStore } from 'react';

const KEY = 'bellhop_taxes_v1';
const DEFAULT_TAXES = [
  { id: 'vat', name: 'VAT', rate: 8 },
  { id: 'svc', name: 'Phí dịch vụ', rate: 5 },
];

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch {}
  return DEFAULT_TAXES;
};

let taxes = load();
const subs = new Set();

export const setTaxes = next => {
  taxes = typeof next === 'function' ? next(taxes) : next;
  try { localStorage.setItem(KEY, JSON.stringify(taxes)); } catch {}
  subs.forEach(f => f());
};

export const useTaxes = () => [
  useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => taxes),
  setTaxes,
];

export const EMPTY_TAX = { ids: [], extra: [] };

export const activeTaxes = (list, sel) => {
  const s = sel || EMPTY_TAX;
  const preset = (s.ids || []).map(id => list.find(t => t.id === id)).filter(Boolean);
  const extra = s.extra || [];
  return [...preset, ...extra].filter(t => +t.rate > 0);
};

export const taxSum = (list, sel) => activeTaxes(list, sel).reduce((a, t) => a + (+t.rate || 0), 0);

export const taxLabel = (list, sel) => activeTaxes(list, sel).map(t => `${t.name} ${t.rate}%`).join(' + ');

// VAT mặc định cho mọi màn, không cho chỉnh tại chỗ — chỉ đổi ở Cấu hình → Thuế/Phí. Đơn từ OTA đã gồm thuế trong giá nên không cộng thêm.
export const vatOf = list => +(list.find(t => t.id === 'vat')?.rate ?? 8);
