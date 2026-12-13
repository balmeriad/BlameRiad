import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Box,
  FileDown,
  Filter,
  Home,
  Pencil,
  Plus,
  Printer,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { formatTk, parseNumInput } from './DashboardAndEntries';
import type {
  OnlineMelaExpense,
  OnlineMelaIncome,
  OnlineMelaProduct,
  OnlineMelaProductSale,
  OnlineMelaTab,
  OnlineMelaUser,
  OnlineMelaWithdrawal,
} from '../types';

interface CashRegisterViewProps {
  today: string;
  isAdmin: boolean;
  users: OnlineMelaUser[];
  incomes: OnlineMelaIncome[];
  expenses: OnlineMelaExpense[];
  productSales: OnlineMelaProductSale[];
  withdrawals: OnlineMelaWithdrawal[];
  onNavigate: (tab: OnlineMelaTab) => void;
}

export function CashRegisterView({
  today,
  isAdmin,
  users,
  incomes,
  expenses,
  productSales,
  withdrawals,
  onNavigate,
}: CashRegisterViewProps) {
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [selectedStaffId, setSelectedStaffId] = useState<string>('all');

  const inRange = (d: string) =>
    (!startDate || d >= startDate) && (!endDate || d <= endDate);

  const staffFilterNum = selectedStaffId === 'all' ? null : Number(selectedStaffId);

  const filteredIncomes = incomes.filter(
    (i) => inRange(i.date) && (staffFilterNum === null || i.staffId === staffFilterNum)
  );
  const filteredSales = productSales.filter(
    (s) => inRange(s.date) && (staffFilterNum === null || s.staffId === staffFilterNum)
  );
  const filteredExpenses = expenses.filter((e) => inRange(e.date));
  const filteredWithdrawals = withdrawals.filter(
    (w) => inRange(w.date) && (staffFilterNum === null || w.staffId === staffFilterNum)
  );

  const totalIncome = filteredIncomes.reduce((s, i) => s + i.amount, 0);
  const totalSales = filteredSales.reduce((s, p) => s + p.totalPrice, 0);
  const totalExpense = filteredExpenses.reduce((s, e) => s + e.amount, 0);
  const totalCommission = filteredIncomes.reduce((s, i) => s + i.commissionAmount, 0);
  const totalWithdrawal = filteredWithdrawals.reduce((s, w) => s + w.amount, 0);
  const netCashBalance = totalIncome + totalSales - totalExpense - totalWithdrawal;

  const staffBreakdown = users
    .filter((u) => staffFilterNum === null || u.id === staffFilterNum)
    .map((u) => {
      const uInc = filteredIncomes.filter((i) => i.staffId === u.id);
      const uSales = filteredSales.filter((s) => s.staffId === u.id);
      const uWd = filteredWithdrawals.filter((w) => w.staffId === u.id);
      const incSum = uInc.reduce((s, i) => s + i.amount, 0);
      const salesSum = uSales.reduce((s, x) => s + x.totalPrice, 0);
      const commSum = uInc.reduce((s, i) => s + i.commissionAmount, 0);
      const wdSum = uWd.reduce((s, w) => s + w.amount, 0);
      const shopBalance = incSum - commSum;
      const due = commSum - wdSum;
      return {
        user: u,
        incSum,
        salesSum,
        commSum,
        shopBalance,
        wdSum,
        due,
        entriesCount: uInc.length,
      };
    })
    .filter((r) => r.incSum > 0 || r.salesSum > 0 || r.wdSum > 0);

  // Income breakdown grouped by date + staff
  const incomeSummaryMap = new Map<
    string,
    { date: string; staffName: string; count: number; amount: number; commission: number }
  >();
  for (const inc of filteredIncomes) {
    const key = `${inc.date}__${inc.staffId}`;
    const existing = incomeSummaryMap.get(key);
    if (existing) {
      existing.count += 1;
      existing.amount += inc.amount;
      existing.commission += inc.commissionAmount;
    } else {
      incomeSummaryMap.set(key, {
        date: inc.date,
        staffName: inc.staffName,
        count: 1,
        amount: inc.amount,
        commission: inc.commissionAmount,
      });
    }
  }
  const incomeSummaryRows = Array.from(incomeSummaryMap.values());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ক্যাশ রেজিস্টার ও সারসংক্ষেপ
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            তারিখ অনুযায়ী ইনকাম, প্রোডাক্ট বিক্রি, খরচ, কমিশন ও নিট ক্যাশ হিসাব
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 no-print">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            title="ড্যাশবোর্ড"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('monthly-profit')}
            title="মাসিক লাভ"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
          >
            <TrendingUp className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            title="প্রিন্ট করুন"
            className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end no-print">
        <div>
          <label htmlFor="cr-start" className="block text-xs font-semibold text-slate-600 mb-1.5">
            শুরুর তারিখ:
          </label>
          <input
            id="cr-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label htmlFor="cr-end" className="block text-xs font-semibold text-slate-600 mb-1.5">
            শেষের তারিখ:
          </label>
          <input
            id="cr-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label htmlFor="cr-staff" className="block text-xs font-semibold text-slate-600 mb-1.5">
            স্টাফ নির্বাচন:
          </label>
          <select
            id="cr-staff"
            disabled={!isAdmin}
            value={selectedStaffId}
            onChange={(e) => setSelectedStaffId(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
          >
            <option value="all">সকল স্টাফ</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => {
            setStartDate(today);
            setEndDate(today);
            setSelectedStaffId('all');
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
        >
          <Filter className="w-3.5 h-3.5" />
          আজকের রিপোর্ট / রিসেট
        </button>
      </div>

      {/* 6 Gradient KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
        <div className="rounded-xl p-4 text-white bg-gradient-to-br from-[#10B981] to-[#059669] shadow-sm">
          <p className="text-[11px] font-medium text-emerald-100">মোট ইনকাম</p>
          <p className="text-lg font-bold mt-1.5 font-mono tabular-nums">{formatTk(totalIncome)}</p>
        </div>
        <div className="rounded-xl p-4 text-white bg-gradient-to-br from-[#0284C7] to-[#0369A1] shadow-sm">
          <p className="text-[11px] font-medium text-sky-100">প্রোডাক্ট বিক্রি</p>
          <p className="text-lg font-bold mt-1.5 font-mono tabular-nums">{formatTk(totalSales)}</p>
        </div>
        <div className="rounded-xl p-4 text-white bg-gradient-to-br from-[#EF4444] to-[#DC2626] shadow-sm">
          <p className="text-[11px] font-medium text-red-100">মোট খরচ</p>
          <p className="text-lg font-bold mt-1.5 font-mono tabular-nums">{formatTk(totalExpense)}</p>
        </div>
        <div className="rounded-xl p-4 text-white bg-gradient-to-br from-[#F59E0B] to-[#D97706] shadow-sm">
          <p className="text-[11px] font-medium text-amber-100">মোট কমিশন</p>
          <p className="text-lg font-bold mt-1.5 font-mono tabular-nums">
            {formatTk(totalCommission)}
          </p>
        </div>
        <div className="rounded-xl p-4 text-white bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] shadow-sm">
          <p className="text-[11px] font-medium text-violet-100">স্টাফ উত্তোলন</p>
          <p className="text-lg font-bold mt-1.5 font-mono tabular-nums">
            {formatTk(totalWithdrawal)}
          </p>
        </div>
        <div className="rounded-xl p-4 text-white bg-gradient-to-br from-[#4F46E5] to-[#3B82F6] shadow-sm">
          <p className="text-[11px] font-medium text-indigo-100">নিট ক্যাশ ব্যালেন্স</p>
          <p className="text-lg font-bold mt-1.5 font-mono tabular-nums">
            {formatTk(netCashBalance)}
          </p>
        </div>
      </div>

      {/* Table 1: Staff Income, Product Sales, Commission, Shop Balance, Withdrawal & Due */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">
            স্টাফ অনুযায়ী ইনকাম, প্রোডাক্ট বিক্রি, কমিশন, দোকান ব্যালেন্স, উত্তোলন ও বকেয়া
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-5 font-semibold">স্টাফের নাম</th>
                <th className="py-3 px-4 font-semibold">ইনকাম</th>
                <th className="py-3 px-4 font-semibold">প্রোডাক্ট বিক্রি</th>
                <th className="py-3 px-4 font-semibold">মোট কমিশন</th>
                <th className="py-3 px-4 font-semibold">দোকান ব্যালেন্স</th>
                <th className="py-3 px-4 font-semibold">উত্তোলন</th>
                <th className="py-3 px-5 font-semibold">বকেয়া / জমা (Due)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {staffBreakdown.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    এই ডেট রেঞ্জে কোনো লেনদেন পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                staffBreakdown.map((row) => (
                  <tr key={row.user.id} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-semibold text-slate-800">{row.user.name}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {formatTk(row.incSum)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {formatTk(row.salesSum)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {formatTk(row.commSum)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums font-bold text-blue-600">
                      {formatTk(row.shopBalance)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {formatTk(row.wdSum)}
                    </td>
                    <td className="py-3 px-5 font-mono tabular-nums text-slate-700">
                      {formatTk(row.due)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Table 2: Staff Withdrawal Breakdown */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <Wallet className="w-4 h-4 text-slate-600" />
          <h2 className="text-sm font-bold text-slate-900">
            স্টাফ উত্তোলনের বিবরণী (তারিখভিত্তিক রেঞ্জ)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-5 font-semibold">স্টাফ নাম</th>
                <th className="py-3 px-4 font-semibold">তারিখ</th>
                <th className="py-3 px-4 font-semibold">নোট</th>
                <th className="py-3 px-4 font-semibold">উত্তোলনের পরিমাণ</th>
                <th className="py-3 px-5 font-semibold">এন্ট্রি টাইম</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredWithdrawals.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    এই ডেট রেঞ্জে কোনো স্টাফ উত্তোলনের রেকর্ড নেই।
                  </td>
                </tr>
              ) : (
                filteredWithdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-semibold text-slate-800">{w.staffName}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{w.date}</td>
                    <td className="py-3 px-4 text-slate-500">{w.note || '-'}</td>
                    <td className="py-3 px-4 font-bold text-red-600 font-mono tabular-nums">
                      {formatTk(w.amount)}
                    </td>
                    <td className="py-3 px-5 font-mono text-slate-500">{w.entryTime}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Table 3: Income Summary */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">ইনকাম বিবরণী</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-5 font-semibold">তারিখ</th>
                <th className="py-3 px-4 font-semibold">স্টাফ নেম</th>
                <th className="py-3 px-4 font-semibold">মোট এন্ট্রি</th>
                <th className="py-3 px-4 font-semibold">টাকার পরিমাণ</th>
                <th className="py-3 px-5 font-semibold">স্টাফ কমিশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {incomeSummaryRows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    এই ডেট রেঞ্জে কোনো ইনকাম এন্ট্রি নেই।
                  </td>
                </tr>
              ) : (
                incomeSummaryRows.map((row) => (
                  <tr key={`${row.date}_${row.staffName}`} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-mono text-slate-600">{row.date}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.staffName}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {row.count} টি
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-600 font-mono tabular-nums">
                      {formatTk(row.amount)}
                    </td>
                    <td className="py-3 px-5 font-semibold text-blue-600 font-mono tabular-nums">
                      {formatTk(row.commission)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface ProductsDashboardViewProps {
  today: string;
  isAdmin: boolean;
  products: OnlineMelaProduct[];
  productSales: OnlineMelaProductSale[];
  onCreateProduct: (payload: {
    name: string;
    price: number;
    stockQuantity: number;
  }) => Promise<void>;
  onUpdateProduct: (
    id: number,
    payload: { name: string; price: number; stockQuantity: number }
  ) => Promise<void>;
  onCreateSale: (payload: {
    productId: number;
    quantity: number;
    unitPrice?: number;
    totalPrice?: number;
    date: string;
  }) => Promise<void>;
  onUpdateSale: (
    id: string,
    payload: { quantity: number; totalPrice: number; date: string }
  ) => Promise<void>;
  onDeleteSale: (id: string) => Promise<void>;
}

export function ProductsDashboardView({
  today,
  isAdmin,
  products,
  productSales,
  onCreateProduct,
  onUpdateProduct,
  onCreateSale,
  onUpdateSale,
  onDeleteSale,
}: ProductsDashboardViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [saleFrom, setSaleFrom] = useState('');
  const [saleTo, setSaleTo] = useState('');

  // Modals
  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [sellProductId, setSellProductId] = useState<number>(products[0]?.id ?? 0);
  const [sellQty, setSellQty] = useState('1');
  const [sellTotalOverride, setSellTotalOverride] = useState('');
  const [sellDate, setSellDate] = useState(today);
  const [sellSaving, setSellSaving] = useState(false);
  const [sellError, setSellError] = useState<string | null>(null);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<OnlineMelaProduct | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodStock, setProdStock] = useState('');
  const [productSaving, setProductSaving] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);

  const [editingSale, setEditingSale] = useState<OnlineMelaProductSale | null>(null);
  const [editSaleQty, setEditSaleQty] = useState('1');
  const [editSaleTotal, setEditSaleTotal] = useState('0');
  const [editSaleDate, setEditSaleDate] = useState(today);
  const [editSaleSaving, setEditSaleSaving] = useState(false);
  const [editSaleError, setEditSaleError] = useState<string | null>(null);

  const totalProductsCount = products.length;
  const totalCurrentStock = products.reduce((s, p) => s + p.stockQuantity, 0);
  const totalSoldQty = productSales.reduce((s, x) => s + x.quantity, 0);
  const totalSalesRevenue = productSales.reduce((s, x) => s + x.totalPrice, 0);

  const filteredProducts = products.filter((p) =>
    !searchQuery.trim()
      ? true
      : p.name.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const filteredSales = productSales.filter((s) => {
    if (saleFrom && s.date < saleFrom) return false;
    if (saleTo && s.date > saleTo) return false;
    return true;
  });

  const openAddProduct = () => {
    setEditingProduct(null);
    setProdName('');
    setProdPrice('');
    setProdStock('0');
    setProductError(null);
    setProductModalOpen(true);
  };

  const openEditProduct = (p: OnlineMelaProduct) => {
    setEditingProduct(p);
    setProdName(p.name);
    setProdPrice(String(p.price));
    setProdStock(String(p.stockQuantity));
    setProductError(null);
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    if (productSaving) return;
    setProductError(null);

    const cleanName = prodName.trim();
    const parsedPrice = parseNumInput(prodPrice);
    const parsedStock = prodStock.trim() === '' ? 0 : parseNumInput(prodStock);

    if (!cleanName) {
      setProductError('প্রোডাক্টের নাম লিখুন।');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setProductError('বিক্রয়মূল্য ০ টাকার বেশি একটি সঠিক সংখ্যা হতে হবে।');
      return;
    }
    if (!Number.isFinite(parsedStock) || parsedStock < 0 || !Number.isInteger(parsedStock)) {
      setProductError('স্টক পরিমাণ ০ বা তার বেশি পূর্ণসংখ্যা (যেমন: 0, 10) হতে হবে।');
      return;
    }

    setProductSaving(true);
    try {
      if (editingProduct) {
        await onUpdateProduct(editingProduct.id, {
          name: cleanName,
          price: Math.round(parsedPrice * 100) / 100,
          stockQuantity: parsedStock,
        });
      } else {
        await onCreateProduct({
          name: cleanName,
          price: Math.round(parsedPrice * 100) / 100,
          stockQuantity: parsedStock,
        });
      }
      setProductModalOpen(false);
    } catch (error) {
      setProductError(
        error instanceof Error ? error.message : 'প্রোডাক্ট সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setProductSaving(false);
    }
  };

  const openSellModal = () => {
    const firstAvailable = products.find((p) => p.stockQuantity > 0) ?? products[0];
    setSellProductId(firstAvailable?.id ?? 0);
    setSellQty('1');
    setSellTotalOverride('');
    setSellDate(today);
    setSellError(null);
    setSellModalOpen(true);
  };

  const selectedSellProduct = products.find((p) => p.id === sellProductId);
  const selectedProductStock = selectedSellProduct?.stockQuantity ?? 0;
  const parsedSellQty = parseNumInput(sellQty);
  const sellQtyNum = Number.isFinite(parsedSellQty) ? Math.max(1, Math.floor(parsedSellQty)) : 1;
  const autoSellTotal = selectedSellProduct ? selectedSellProduct.price * sellQtyNum : 0;

  const handleConfirmSell = async (e: FormEvent) => {
    e.preventDefault();
    if (sellSaving) return;
    setSellError(null);

    if (!sellProductId || !selectedSellProduct) {
      setSellError('প্রোডাক্ট নির্বাচন করুন।');
      return;
    }
    if (selectedProductStock <= 0) {
      setSellError('এই প্রোডাক্টটির স্টক বর্তমানে শূন্য।');
      return;
    }
    if (!Number.isFinite(parsedSellQty) || parsedSellQty < 1 || !Number.isInteger(parsedSellQty)) {
      setSellError('সঠিক বিক্রির পরিমাণ (পূর্ণসংখ্যা) লিখুন।');
      return;
    }
    if (sellQtyNum > selectedProductStock) {
      setSellError(`পর্যাপ্ত স্টক নেই (বর্তমান স্টক: ${selectedProductStock} পিস)।`);
      return;
    }

    const parsedOverride =
      isAdmin && sellTotalOverride.trim() !== '' ? parseNumInput(sellTotalOverride) : undefined;
    if (parsedOverride !== undefined && (!Number.isFinite(parsedOverride) || parsedOverride <= 0)) {
      setSellError('কাস্টম মোট দাম অবশ্যই ০ টাকার বেশি হতে হবে।');
      return;
    }

    setSellSaving(true);
    try {
      await onCreateSale({
        productId: sellProductId,
        quantity: sellQtyNum,
        totalPrice: parsedOverride,
        date: sellDate,
      });
      setSellModalOpen(false);
    } catch (error) {
      setSellError(
        error instanceof Error ? error.message : 'প্রোডাক্ট বিক্রি সম্পন্ন করা যায়নি।'
      );
    } finally {
      setSellSaving(false);
    }
  };

  const openEditSaleModal = (sale: OnlineMelaProductSale) => {
    setEditingSale(sale);
    setEditSaleQty(String(sale.quantity));
    setEditSaleTotal(String(sale.totalPrice));
    setEditSaleDate(sale.date);
    setEditSaleError(null);
  };

  const handleSaveSaleEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingSale || editSaleSaving) return;
    setEditSaleError(null);

    const parsedQty = parseNumInput(editSaleQty);
    const parsedTotal = parseNumInput(editSaleTotal);
    if (!Number.isFinite(parsedQty) || parsedQty < 1 || !Number.isInteger(parsedQty)) {
      setEditSaleError('সঠিক পরিমাণ (পূর্ণসংখ্যা) লিখুন।');
      return;
    }
    if (!Number.isFinite(parsedTotal) || parsedTotal < 0) {
      setEditSaleError('সঠিক মোট দাম লিখুন।');
      return;
    }

    setEditSaleSaving(true);
    try {
      await onUpdateSale(editingSale.id, {
        quantity: parsedQty,
        totalPrice: Math.round(parsedTotal * 100) / 100,
        date: editSaleDate,
      });
      setEditingSale(null);
    } catch (error) {
      setEditSaleError(
        error instanceof Error ? error.message : 'বিক্রয় রেকর্ড আপডেট করা যায়নি।'
      );
    } finally {
      setEditSaleSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">প্রোডাক্ট ড্যাশবোর্ড</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            স্টক এবং বিক্রির সংক্ষিপ্ত বিবরণ
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
          <button
            type="button"
            disabled={products.length === 0}
            onClick={openSellModal}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            বিক্রি করুন
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={openAddProduct}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              নতুন প্রোডাক্ট
            </button>
          )}
        </div>
      </div>

      {/* 4 Gradient Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] shadow-sm">
          <Box className="w-9 h-9 text-white/20 absolute right-4 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-blue-100">মোট প্রোডাক্ট</p>
          <p className="text-2xl font-bold mt-2 font-mono tabular-nums">
            {totalProductsCount} টি
          </p>
        </div>
        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#10B981] to-[#059669] shadow-sm">
          <Box className="w-9 h-9 text-white/20 absolute right-4 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-emerald-100">বর্তমান স্টক</p>
          <p className="text-2xl font-bold mt-2 font-mono tabular-nums">
            {totalCurrentStock} পিস
          </p>
        </div>
        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#F59E0B] to-[#D97706] shadow-sm">
          <ShoppingBag className="w-9 h-9 text-white/20 absolute right-4 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-amber-100">মোট বিক্রি</p>
          <p className="text-2xl font-bold mt-2 font-mono tabular-nums">
            {totalSoldQty} পিস
          </p>
        </div>
        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#EF4444] to-[#DC2626] shadow-sm">
          <Wallet className="w-9 h-9 text-white/20 absolute right-4 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-red-100">সর্বমোট বিক্রয়মূল্য</p>
          <p className="text-2xl font-bold mt-2 font-mono tabular-nums">
            {formatTk(totalSalesRevenue)}
          </p>
        </div>
      </div>

      {/* Product Stock List */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">প্রোডাক্ট স্টক তালিকা</h2>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              সকল যোগ করা প্রোডাক্ট অটোমেটিক স্থায়ীভাবে সংরক্ষিত থাকে এবং কেউ ডিলিট করতে পারবে না
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="প্রোডাক্ট খুঁজুন..."
              className="w-full min-h-[36px] pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-full text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-5 font-semibold">ক্রমিক</th>
                <th className="py-3 px-4 font-semibold">প্রোডাক্টের নাম</th>
                <th className="py-3 px-4 font-semibold">মূল্য</th>
                <th className="py-3 px-4 font-semibold">স্টক পরিমাণ</th>
                <th className="py-3 px-4 font-semibold">তৈরি তারিখ</th>
                {isAdmin && <th className="py-3 px-5 font-semibold text-right">অ্যাকশন</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="py-8 text-center text-slate-400">
                    কোনো প্রোডাক্ট পাওয়া যায়নি। নতুন প্রোডাক্ট যোগ করুন।
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{p.name}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {formatTk(p.price)}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full font-semibold text-[11px] font-mono tabular-nums ${
                          p.stockQuantity > 0
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {p.stockQuantity} পিস
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">{p.createdAt}</td>
                    {isAdmin && (
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditProduct(p)}
                            aria-label={`Edit ${p.name}`}
                            className="w-7 h-7 rounded border border-blue-200 text-blue-600 hover:bg-blue-50 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <span
                            title="স্থায়ীভাবে সংরক্ষিত — ডিলিট করা যাবে না"
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold"
                          >
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            সংরক্ষিত
                          </span>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Sales List */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">প্রোডাক্ট বিক্রয় তালিকা</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <span className="text-xs text-slate-500">হতে:</span>
            <input
              type="date"
              value={saleFrom}
              onChange={(e) => setSaleFrom(e.target.value)}
              className="min-h-[34px] px-2.5 py-1 text-xs font-mono border border-slate-200 rounded-lg text-slate-700"
            />
            <span className="text-xs text-slate-500">পর্যন্ত:</span>
            <input
              type="date"
              value={saleTo}
              onChange={(e) => setSaleTo(e.target.value)}
              className="min-h-[34px] px-2.5 py-1 text-xs font-mono border border-slate-200 rounded-lg text-slate-700"
            />
            <button
              type="button"
              onClick={() => {
                setSaleFrom('');
                setSaleTo('');
              }}
              className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              <Filter className="w-3 h-3" />
              রিসেট
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
            >
              <Printer className="w-3 h-3" />
              প্রিন্ট
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
            >
              <FileDown className="w-3 h-3" />
              পিডিএফ
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-5 font-semibold">তারিখ ও সময়</th>
                <th className="py-3 px-4 font-semibold">প্রোডাক্টের নাম</th>
                <th className="py-3 px-4 font-semibold">পরিমাণ</th>
                <th className="py-3 px-4 font-semibold">একক মূল্য</th>
                <th className="py-3 px-4 font-semibold">মোট দাম</th>
                {isAdmin && <th className="py-3 px-5 font-semibold text-right">অ্যাকশন</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="py-8 text-center text-slate-400">
                    কোনো বিক্রয়ের রেকর্ড পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                filteredSales.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-mono text-slate-600 whitespace-nowrap">
                      {s.displayDateTime}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{s.productName}</td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold text-[11px] font-mono">
                        {s.quantity} পিস
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-700">
                      {formatTk(s.unitPrice)}
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-600 font-mono tabular-nums">
                      {formatTk(s.totalPrice)}
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditSaleModal(s)}
                            aria-label={`Edit sale ${s.productName}`}
                            className="w-7 h-7 rounded border border-blue-200 text-blue-600 hover:bg-blue-50 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void onDeleteSale(s.id).catch(() => {})}
                            aria-label={`Delete sale ${s.productName}`}
                            className="w-7 h-7 rounded border border-red-200 text-red-600 hover:bg-red-50 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Sell Product Modal */}
      {sellModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmSell}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">প্রোডাক্ট বিক্রি করুন</h3>
              <button
                type="button"
                onClick={() => setSellModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  প্রোডাক্ট নির্বাচন করুন:
                </label>
                <select
                  required
                  value={sellProductId}
                  onChange={(e) => {
                    setSellProductId(Number(e.target.value));
                    setSellQty('1');
                    setSellTotalOverride('');
                    setSellError(null);
                  }}
                  className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatTk(p.price)} (স্টক: {p.stockQuantity})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পরিমাণ (পিস):
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    disabled={selectedProductStock <= 0}
                    value={sellQty}
                    onChange={(e) => setSellQty(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg disabled:bg-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    তারিখ:
                  </label>
                  <input
                    type="date"
                    required
                    value={sellDate}
                    onChange={(e) => setSellDate(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              {selectedSellProduct && selectedProductStock <= 0 && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  এই প্রোডাক্টটির স্টক বর্তমানে শূন্য (০ পিস)। বিক্রি করতে আগে স্টক আপডেট করুন।
                </p>
              )}
              {isAdmin && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    মোট দাম (অটো: {formatTk(autoSellTotal)}):
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={sellTotalOverride}
                    onChange={(e) => setSellTotalOverride(e.target.value)}
                    placeholder={`ডিফল্ট ${autoSellTotal}`}
                    className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                  />
                </div>
              )}
              {sellError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{sellError}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={sellSaving}
                onClick={() => setSellModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={sellSaving || selectedProductStock <= 0}
                className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg cursor-pointer"
              >
                {sellSaving ? 'সম্পন্ন হচ্ছে...' : 'বিক্রি সম্পন্ন করুন'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingProduct ? 'প্রোডাক্ট আপডেট করুন' : 'নতুন প্রোডাক্ট যোগ করুন'}
              </h3>
              <button
                type="button"
                disabled={productSaving}
                onClick={() => setProductModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  প্রোডাক্টের নাম:
                </label>
                <input
                  type="text"
                  required
                  maxLength={140}
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="যেমন: Samsung A24 Ultra Cover"
                  className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    বিক্রয়মূল্য (৳):
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="150.00"
                    className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    স্টক পরিমাণ (পিস):
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    placeholder="10"
                    className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              {productError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{productError}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={productSaving}
                onClick={() => setProductModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={productSaving}
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {productSaving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Sale Modal */}
      {editingSale && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSaleEdit}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                বিক্রয় রেকর্ড এডিট ({editingSale.productName})
              </h3>
              <button
                type="button"
                disabled={editSaleSaving}
                onClick={() => setEditingSale(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  পরিমাণ (পিস):
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={editSaleQty}
                  onChange={(e) => setEditSaleQty(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  মোট দাম (৳):
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={editSaleTotal}
                  onChange={(e) => setEditSaleTotal(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  তারিখ:
                </label>
                <input
                  type="date"
                  required
                  value={editSaleDate}
                  onChange={(e) => setEditSaleDate(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              {editSaleError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{editSaleError}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={editSaleSaving}
                onClick={() => setEditingSale(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={editSaleSaving}
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {editSaleSaving ? 'আপডেট হচ্ছে...' : 'আপডেট করুন'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
