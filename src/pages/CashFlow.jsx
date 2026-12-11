import { useState } from 'react';
import { Tabs } from '../ui.jsx';
import { CashBook } from './FinanceCash.jsx';
import { CashFund, BankFund } from './FinanceFunds.jsx';

const T = [['cash', 'Quỹ tiền mặt', CashFund], ['bank', 'Quỹ tiền gửi', BankFund], ['rep', 'Báo cáo tài chính', CashBook]]; // Cấu hình thu chi đã chuyển sang Cấu hình chung
export default function CashFlow() {
  const [tab, setTab] = useState(T[0][0]), P = T.find(x => x[0] === tab)[2];
  return <><Tabs value={tab} onChange={setTab} items={T.map(x => x.slice(0, 2))} /><P /></>;
}
