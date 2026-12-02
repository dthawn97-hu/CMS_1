import { useState } from 'react';
import { Tabs } from '../ui.jsx';
import { CashBook, CashConfig } from './FinanceCash.jsx';
import { CashFund, BankFund } from './FinanceFunds.jsx';

const T = [['cfg', 'Cấu hình thu chi', CashConfig], ['cash', 'Quỹ tiền mặt', CashFund], ['bank', 'Quỹ tiền gửi', BankFund], ['rep', 'Báo cáo tài chính', CashBook]];
export default function CashFlow() {
  const [tab, setTab] = useState(T[0][0]), P = T.find(x => x[0] === tab)[2];
  return <><Tabs value={tab} onChange={setTab} items={T.map(x => x.slice(0, 2))} /><div className="[&>div.border-b.mb-4]:pl-5 [&>div.flex.gap-2.mb-5]:pl-5"><P /></div></>; // tab con thụt 20px để chữ thẳng hàng với chữ của tab trên (cả hàng Mục thu/Mục chi)
}
