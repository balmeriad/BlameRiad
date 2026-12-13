import { useState, type FormEvent } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  Clock,
  Filter,
  History,
  Home,
  List,
  Pencil,
  Percent,
  Plus,
  Printer,
  Tag,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { formatTk, parseNumInput } from './DashboardAndEntries';
import type {
  OnlineMelaCategory,
  OnlineMelaExpense,
  OnlineMelaIncome,
  OnlineMelaProductSale,
  OnlineMelaRole,
  OnlineMelaTab,
  OnlineMelaUser,
  OnlineMelaWithdrawal,
} from '../types';

function RoleBadge({ role }: { role: OnlineMelaRole }) {
  if (role === 'ownership') {
    return (
      <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider">
        OWNER
      </span>
    );
  }
  if (role === 'admin') {
    return (
      <span className="inline-block px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold uppercase tracking-wider">
        ADMIN
      </span>
    );
  }
  return (
    <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-600 text-white text-[10px] font-bold uppercase tracking-wider">
      STAFF
    </span>
  );
}

interface IncomeSheetViewProps {
  today: string;
  incomes: OnlineMelaIncome[];
  onNavigate: (tab: OnlineMelaTab) => void;
}

export function IncomeSheetView({ today, incomes, onNavigate }: IncomeSheetViewProps) {
  const [selectedDate, setSelectedDate] = useState(today);
  const dailyRows = incomes.filter((i) => i.date === selectedDate);
  const totalAmount = dailyRows.reduce((s, r) => s + r.amount, 0);
  const totalComm = dailyRows.reduce((s, r) => s + r.commissionAmount, 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">দৈনিক ইনকাম শিট</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            তারিখ অনুযায়ী সকল ইনকাম এন্ট্রির বিবরণ
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 text-xs font-mono bg-white border border-slate-200 rounded-lg text-slate-800"
          />
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            title="ড্যাশবোর্ড"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            title="প্রিন্ট"
            className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2 Soft Gradient Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-gradient-to-br from-[#EFF6FF] via-[#F5F3FF] to-[#EEF2FF] rounded-xl border border-indigo-200/60 border-l-4 border-l-indigo-500 p-6 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-lg bg-white text-indigo-600 flex items-center justify-center shadow-xs">
            <Wallet className="w-4 h-4" />
          </div>
          <p className="text-xs font-medium text-slate-500 font-mono">
            মোট ইনকাম ({selectedDate})
          </p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {formatTk(totalAmount)}
          </p>
        </div>

        <div className="bg-gradient-to-br from-[#ECFDF5] via-[#F0FDF4] to-[#E0F2FE] rounded-xl border border-emerald-200/60 border-l-4 border-l-emerald-500 p-6 space-y-2 shadow-sm">
          <div className="w-9 h-9 rounded-lg bg-white text-emerald-600 flex items-center justify-center shadow-xs">
            <Percent className="w-4 h-4" />
          </div>
          <p className="text-xs font-medium text-slate-500">মোট স্টাফ কমিশন</p>
          <p className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {formatTk(totalComm)}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <List className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">ইনকাম এন্ট্রি তালিকা</h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-mono">
            তারিখ: {selectedDate}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-5 font-semibold">নং</th>
                <th className="py-3 px-4 font-semibold">কাজের ক্যাটাগরি</th>
                <th className="py-3 px-4 font-semibold">স্টাফ নাম</th>
                <th className="py-3 px-4 font-semibold">টাকার পরিমাণ</th>
                <th className="py-3 px-4 font-semibold">স্টাফ কমিশন</th>
                <th className="py-3 px-5 font-semibold">এন্ট্রি টাইম</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dailyRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    {selectedDate} তারিখে কোনো ইনকাম এন্ট্রি পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                dailyRows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-5 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                        <Tag className="w-3.5 h-3.5 text-blue-500" />
                        {row.categoryName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700">{row.staffName}</td>
                    <td className="py-3.5 px-4 font-bold text-emerald-600 font-mono tabular-nums">
                      {formatTk(row.amount)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-blue-600 font-mono tabular-nums">
                      {formatTk(row.commissionAmount)}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-slate-500 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {row.entryTime}
                      </span>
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

interface StaffCommissionReportViewProps {
  today: string;
  isAdmin: boolean;
  users: OnlineMelaUser[];
  incomes: OnlineMelaIncome[];
  withdrawals: OnlineMelaWithdrawal[];
  onNavigate: (tab: OnlineMelaTab) => void;
}

export function StaffCommissionReportView({
  today,
  isAdmin,
  users,
  incomes,
  withdrawals,
  onNavigate,
}: StaffCommissionReportViewProps) {
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [staffId, setStaffId] = useState<string>('all');

  const inRange = (d: string) =>
    (!startDate || d >= startDate) && (!endDate || d <= endDate);

  const filterNum = staffId === 'all' ? null : Number(staffId);

  const rows = users
    .filter((u) => filterNum === null || u.id === filterNum)
    .map((u) => {
      const todayInc = incomes.filter((i) => i.staffId === u.id && i.date === today);
      const rangeInc = incomes.filter((i) => i.staffId === u.id && inRange(i.date));
      const rangeWd = withdrawals.filter((w) => w.staffId === u.id && inRange(w.date));

      const todayAmount = todayInc.reduce((s, i) => s + i.amount, 0);
      const todayComm = todayInc.reduce((s, i) => s + i.commissionAmount, 0);
      const rangeAmount = rangeInc.reduce((s, i) => s + i.amount, 0);
      const rangeComm = rangeInc.reduce((s, i) => s + i.commissionAmount, 0);
      const taken = rangeWd.reduce((s, w) => s + w.amount, 0);
      const due = rangeComm - taken;

      return {
        user: u,
        todayAmount,
        todayComm,
        rangeAmount,
        rangeComm,
        taken,
        due,
      };
    })
    .filter((r) => r.rangeAmount > 0 || r.todayAmount > 0 || r.taken > 0);

  const totals = rows.reduce(
    (acc, r) => ({
      todayAmount: acc.todayAmount + r.todayAmount,
      todayComm: acc.todayComm + r.todayComm,
      rangeAmount: acc.rangeAmount + r.rangeAmount,
      rangeComm: acc.rangeComm + r.rangeComm,
      taken: acc.taken + r.taken,
      due: acc.due + r.due,
    }),
    { todayAmount: 0, todayComm: 0, rangeAmount: 0, rangeComm: 0, taken: 0, due: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">স্টাফ কমিশন রিপোর্ট</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            নির্দিষ্ট সময়সীমায় স্টাফদের দৈনিক ও মোট কমিশন এবং উত্তোলনের হিসাব
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end no-print">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            শুরুর তারিখ:
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            শেষের তারিখ:
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            স্টাফ নির্বাচন করুন:
          </label>
          <select
            disabled={!isAdmin}
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white disabled:bg-slate-50"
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
            setStaffId('all');
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
        >
          <Filter className="w-3.5 h-3.5" />
          রিসেট করুন
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">স্টাফ কমিশন বিবরণী</h2>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-mono">
            তারিখ: {startDate || 'শুরু'} থেকে {endDate || 'শেষ'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-4 font-semibold">তারিখ</th>
                <th className="py-3 px-4 font-semibold">স্টাফের নাম</th>
                <th className="py-3 px-3 font-semibold">রোল</th>
                <th className="py-3 px-4 font-semibold">আজকের ইনকাম</th>
                <th className="py-3 px-4 font-semibold">আজকের কমিশন</th>
                <th className="py-3 px-4 font-semibold">রেঞ্জ মোট ইনকাম</th>
                <th className="py-3 px-4 font-semibold">রেঞ্জ মোট কমিশন</th>
                <th className="py-3 px-4 font-semibold">উত্তোলন (Taken)</th>
                <th className="py-3 px-4 font-semibold">বাকি উত্তোলন (Due)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    এই সময়সীমায় কোনো কমিশন রেকর্ড নেই।
                  </td>
                </tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.user.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 font-mono text-slate-500">{endDate || today}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{r.user.name}</td>
                    <td className="py-3.5 px-3">
                      <RoleBadge role={r.user.role} />
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-emerald-600">
                      {formatTk(r.todayAmount)}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700">
                      {formatTk(r.todayComm)}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-emerald-600">
                      {formatTk(r.rangeAmount)}
                    </td>
                    <td className="py-3.5 px-4 font-bold font-mono tabular-nums text-blue-600">
                      {formatTk(r.rangeComm)}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums text-red-600">
                      {formatTk(r.taken)}
                    </td>
                    <td className="py-3.5 px-4 font-bold font-mono tabular-nums text-amber-600">
                      {formatTk(r.due)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {rows.length > 0 && (
              <tfoot>
                <tr className="bg-slate-50/90 border-t-2 border-slate-200 font-bold text-xs">
                  <td colSpan={3} className="py-3.5 px-4 text-right text-slate-800">
                    সর্বমোট:
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-emerald-600">
                    {formatTk(totals.todayAmount)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-800">
                    {formatTk(totals.todayComm)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-emerald-600">
                    {formatTk(totals.rangeAmount)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-blue-600">
                    {formatTk(totals.rangeComm)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-red-600">
                    {formatTk(totals.taken)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-amber-600">
                    {formatTk(totals.due)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}

interface StaffLedgerViewProps {
  today: string;
  isAdmin: boolean;
  users: OnlineMelaUser[];
  incomes: OnlineMelaIncome[];
  withdrawals: OnlineMelaWithdrawal[];
  onCreateWithdrawal: (payload: {
    staffId: number;
    amount: number;
    date: string;
    note: string;
  }) => Promise<void>;
  onDeleteWithdrawal: (id: string) => Promise<void>;
  onNavigate: (tab: OnlineMelaTab) => void;
}

export function StaffLedgerView({
  today,
  isAdmin,
  users,
  incomes,
  withdrawals,
  onCreateWithdrawal,
  onDeleteWithdrawal,
  onNavigate,
}: StaffLedgerViewProps) {
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [staffFilter, setStaffFilter] = useState<string>('all');

  const [wdModalStaff, setWdModalStaff] = useState<{
    user: OnlineMelaUser;
    due: number;
  } | null>(null);
  const [wdAmount, setWdAmount] = useState('');
  const [wdDate, setWdDate] = useState(today);
  const [wdNote, setWdNote] = useState('');
  const [wdSaving, setWdSaving] = useState(false);
  const [wdError, setWdError] = useState<string | null>(null);

  const inRange = (d: string) =>
    (!startDate || d >= startDate) && (!endDate || d <= endDate);

  const filterNum = staffFilter === 'all' ? null : Number(staffFilter);

  const ledgerRows = users
    .filter((u) => filterNum === null || u.id === filterNum)
    .map((u) => {
      const uInc = incomes.filter((i) => i.staffId === u.id && inRange(i.date));
      const uWd = withdrawals.filter((w) => w.staffId === u.id && inRange(w.date));
      const incSum = uInc.reduce((s, i) => s + i.amount, 0);
      const commSum = uInc.reduce((s, i) => s + i.commissionAmount, 0);
      const shopSum = incSum - commSum;
      const wdSum = uWd.reduce((s, w) => s + w.amount, 0);
      const due = commSum - wdSum;
      return { user: u, incSum, commSum, shopSum, wdSum, due };
    });

  const handleOpenWithdraw = (user: OnlineMelaUser, due: number) => {
    setWdModalStaff({ user, due });
    setWdAmount(due > 0 ? String(due) : '');
    setWdDate(today);
    setWdNote('');
    setWdError(null);
  };

  const handleSaveWithdraw = async (e: FormEvent) => {
    e.preventDefault();
    if (!wdModalStaff || wdSaving) return;
    setWdError(null);
    const amt = parseNumInput(wdAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setWdError('সঠিক উত্তোলনের পরিমাণ (০ টাকার বেশি) লিখুন।');
      return;
    }
    setWdSaving(true);
    try {
      await onCreateWithdrawal({
        staffId: wdModalStaff.user.id,
        amount: Math.round(amt * 100) / 100,
        date: wdDate,
        note: wdNote.trim(),
      });
      setWdModalStaff(null);
    } catch (error) {
      setWdError(
        error instanceof Error ? error.message : 'উত্তোলন সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setWdSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">স্টাফ লেজার ও ক্যাশ</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            নির্দিষ্ট সময়সীমায় স্টাফদের মোট ইনকাম, কমিশন এবং বকেয়া হিসাব
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end no-print">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            শুরুর তারিখ:
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            শেষের তারিখ:
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            স্টাফ নির্বাচন করুন:
          </label>
          <select
            disabled={!isAdmin}
            value={staffFilter}
            onChange={(e) => setStaffFilter(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white disabled:bg-slate-50"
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
            setStartDate('');
            setEndDate('');
            setStaffFilter('all');
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
        >
          <Filter className="w-3.5 h-3.5" />
          রিসেট করুন
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">স্টাফ ভিত্তিক লেজার সামারি</h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-mono">
            তারিখ: {startDate || 'সর্বমোট'} থেকে {endDate || 'আজ'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-5 font-semibold">স্টাফের নাম</th>
                <th className="py-3 px-3 font-semibold">রোল</th>
                <th className="py-3 px-4 font-semibold">মোট ইনকাম</th>
                <th className="py-3 px-4 font-semibold">মোট কমিশন</th>
                <th className="py-3 px-4 font-semibold">দোকান জমা টাকা</th>
                <th className="py-3 px-4 font-semibold">উত্তোলন (Taken)</th>
                <th className="py-3 px-4 font-semibold">বকেয়া (Due)</th>
                {isAdmin && <th className="py-3 px-5 font-semibold text-right">অ্যাকশন</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledgerRows.map((r) => (
                <tr key={r.user.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-5 font-semibold text-slate-800">{r.user.name}</td>
                  <td className="py-3.5 px-3">
                    <RoleBadge role={r.user.role} />
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-800">
                    {formatTk(r.incSum)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-800">
                    {formatTk(r.commSum)}
                  </td>
                  <td className="py-3.5 px-4 font-bold font-mono tabular-nums text-emerald-600">
                    {formatTk(r.shopSum)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-800">
                    {formatTk(r.wdSum)}
                  </td>
                  <td className="py-3.5 px-4 font-bold font-mono tabular-nums text-blue-600">
                    {formatTk(r.due)}
                  </td>
                  {isAdmin && (
                    <td className="py-3.5 px-5 text-right whitespace-nowrap no-print">
                      <button
                        type="button"
                        onClick={() => handleOpenWithdraw(r.user, r.due)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 rounded-full transition-colors cursor-pointer"
                      >
                        <History className="w-3 h-3" />
                        উত্তোলন এন্ট্রি
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Withdrawal Log */}
      {withdrawals.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">সাম্প্রতিক উত্তোলন তালিকা</h2>
            <span className="text-xs font-mono text-red-600 font-semibold">
              মোট উত্তোলন: {formatTk(withdrawals.reduce((s, w) => s + w.amount, 0))}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                  <th className="py-3 px-5 font-semibold">তারিখ</th>
                  <th className="py-3 px-4 font-semibold">স্টাফের নাম</th>
                  <th className="py-3 px-4 font-semibold">নোট</th>
                  <th className="py-3 px-4 font-semibold">উত্তোলনের পরিমাণ</th>
                  <th className="py-3 px-4 font-semibold">সময়</th>
                  {isAdmin && <th className="py-3 px-5 font-semibold text-right">ডিলিট</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {withdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-mono text-slate-600">{w.date}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{w.staffName}</td>
                    <td className="py-3 px-4 text-slate-500">{w.note || '-'}</td>
                    <td className="py-3 px-4 font-bold text-red-600 font-mono tabular-nums">
                      {formatTk(w.amount)}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-500">{w.entryTime}</td>
                    {isAdmin && (
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => void onDeleteWithdrawal(w.id).catch(() => {})}
                          aria-label="Delete withdrawal"
                          className="w-7 h-7 rounded border border-red-200 text-red-600 hover:bg-red-50 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Withdrawal Entry Modal */}
      {wdModalStaff && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveWithdraw}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  স্টাফ উত্তোলন এন্ট্রি ({wdModalStaff.user.name})
                </h3>
                <p className="text-xs text-blue-600 font-mono mt-0.5">
                  বর্তমান বকেয়া (Due): {formatTk(wdModalStaff.due)}
                </p>
              </div>
              <button
                type="button"
                disabled={wdSaving}
                onClick={() => setWdModalStaff(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  উত্তোলনের পরিমাণ (৳):
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={wdAmount}
                  onChange={(e) => setWdAmount(e.target.value)}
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
                  value={wdDate}
                  onChange={(e) => setWdDate(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নোট (অপশনাল):
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={wdNote}
                  onChange={(e) => setWdNote(e.target.value)}
                  placeholder="নগদ / বিকাশ..."
                  className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              {wdError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{wdError}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={wdSaving}
                onClick={() => setWdModalStaff(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={wdSaving}
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {wdSaving ? 'সংরক্ষণ হচ্ছে...' : 'উত্তোলন সংরক্ষণ করুন'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

interface ManageAllIncomesViewProps {
  categories: OnlineMelaCategory[];
  users: OnlineMelaUser[];
  incomes: OnlineMelaIncome[];
  onUpdateIncome: (
    id: string,
    payload: {
      categoryId: number;
      staffId: number;
      amount: number;
      commissionAmount?: number | '';
      date: string;
      note: string;
    }
  ) => Promise<void>;
  onDeleteIncome: (id: string) => Promise<void>;
  onNavigate: (tab: OnlineMelaTab) => void;
}

export function ManageAllIncomesView({
  categories,
  users,
  incomes,
  onUpdateIncome,
  onDeleteIncome,
  onNavigate,
}: ManageAllIncomesViewProps) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [staffId, setStaffId] = useState<string>('all');

  const [editing, setEditing] = useState<OnlineMelaIncome | null>(null);
  const [editCatId, setEditCatId] = useState<number>(0);
  const [editStaffId, setEditStaffId] = useState<number>(0);
  const [editAmount, setEditAmount] = useState('');
  const [editComm, setEditComm] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const filterNum = staffId === 'all' ? null : Number(staffId);
  const filtered = incomes.filter((i) => {
    if (startDate && i.date < startDate) return false;
    if (endDate && i.date > endDate) return false;
    if (filterNum !== null && i.staffId !== filterNum) return false;
    return true;
  });

  const filteredAmount = filtered.reduce((s, i) => s + i.amount, 0);
  const filteredComm = filtered.reduce((s, i) => s + i.commissionAmount, 0);

  const openEdit = (inc: OnlineMelaIncome) => {
    setEditing(inc);
    setEditCatId(inc.categoryId);
    setEditStaffId(inc.staffId);
    setEditAmount(String(inc.amount));
    setEditComm(String(inc.commissionAmount));
    setEditDate(inc.date);
    setEditNote(inc.note);
    setEditError(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || editSaving) return;
    setEditError(null);

    const parsedAmount = parseNumInput(editAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setEditError('সঠিক টাকার পরিমাণ (০ টাকার বেশি) লিখুন।');
      return;
    }
    let parsedComm: number | '' = '';
    if (editComm.trim() !== '') {
      const c = parseNumInput(editComm);
      if (!Number.isFinite(c) || c < 0 || c > parsedAmount) {
        setEditError('কমিশনের পরিমাণ ০ থেকে মোট টাকার মধ্যে হতে হবে।');
        return;
      }
      parsedComm = Math.round(c * 100) / 100;
    }

    setEditSaving(true);
    try {
      await onUpdateIncome(editing.id, {
        categoryId: editCatId,
        staffId: editStaffId,
        amount: Math.round(parsedAmount * 100) / 100,
        commissionAmount: parsedComm,
        date: editDate,
        note: editNote.trim(),
      });
      setEditing(null);
    } catch (error) {
      setEditError(
        error instanceof Error ? error.message : 'ইনকাম আপডেট করা যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">সকল ইনকাম ম্যানেজ</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            সকল স্টাফের ইনকাম এন্ট্রি ও তথ্যসমূহ ফিল্টার এবং নিয়ন্ত্রণ করুন
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('add-income')}
            title="নতুন ইনকাম যোগ করুন"
            className="w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end no-print">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            শুরুর তারিখ:
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            শেষের তারিখ:
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            স্টাফ নির্বাচন করুন:
          </label>
          <select
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            className="w-full min-h-[40px] px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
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
            setStartDate('');
            setEndDate('');
            setStaffId('all');
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
        >
          <Filter className="w-3.5 h-3.5" />
          রিসেট করুন
        </button>
      </div>

      {/* 2 Gradient Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#10B981] to-[#059669] shadow-sm">
          <Wallet className="w-10 h-10 text-white/20 absolute right-5 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-emerald-100">ফিল্টারকৃত মোট ইনকাম</p>
          <p className="text-2xl font-bold mt-2 font-mono tabular-nums">
            {formatTk(filteredAmount)}
          </p>
        </div>
        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#F59E0B] to-[#D97706] shadow-sm">
          <Percent className="w-10 h-10 text-white/20 absolute right-5 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-amber-100">ফিল্টারকৃত মোট কমিশন</p>
          <p className="text-2xl font-bold mt-2 font-mono tabular-nums">
            {formatTk(filteredComm)}
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <List className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">ইনকাম এন্ট্রি তালিকা</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-5 font-semibold">তারিখ</th>
                <th className="py-3 px-4 font-semibold">স্টাফ নাম</th>
                <th className="py-3 px-4 font-semibold">এন্ট্রি ক্যাটাগরি</th>
                <th className="py-3 px-4 font-semibold">পরিমাণ</th>
                <th className="py-3 px-4 font-semibold">কমিশন</th>
                <th className="py-3 px-5 font-semibold text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    কোনো ইনকাম এন্ট্রি পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                filtered.map((inc) => (
                  <tr key={inc.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-5 font-mono text-slate-600 whitespace-nowrap">
                      {inc.date}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{inc.staffName}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full border border-slate-200 bg-slate-50 text-slate-700 font-medium text-[11px]">
                        {inc.categoryName}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-600 font-mono tabular-nums">
                      {formatTk(inc.amount)}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-amber-600 font-mono tabular-nums">
                      {formatTk(inc.commissionAmount)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(inc)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 rounded-full cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          এডিট
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteIncome(inc.id).catch(() => {})}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded-full cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          ডিলিট
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Income Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">ইনকাম এন্ট্রি এডিট করুন</h3>
              <button
                type="button"
                disabled={editSaving}
                onClick={() => setEditing(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ক্যাটাগরি:
                </label>
                <select
                  value={editCatId}
                  onChange={(e) => setEditCatId(Number(e.target.value))}
                  className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  স্টাফ:
                </label>
                <select
                  value={editStaffId}
                  onChange={(e) => setEditStaffId(Number(e.target.value))}
                  className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    পরিমাণ (৳):
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    কমিশন (৳):
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={editComm}
                    onChange={(e) => setEditComm(e.target.value)}
                    className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  তারিখ:
                </label>
                <input
                  type="date"
                  required
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নোট:
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              {editError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{editError}</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={editSaving}
                onClick={() => setEditing(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={editSaving}
                className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg cursor-pointer"
              >
                {editSaving ? 'আপডেট হচ্ছে...' : 'আপডেট করুন'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

interface MonthlyProfitViewProps {
  today: string;
  incomes: OnlineMelaIncome[];
  expenses: OnlineMelaExpense[];
  productSales: OnlineMelaProductSale[];
  withdrawals: OnlineMelaWithdrawal[];
  onNavigate: (tab: OnlineMelaTab) => void;
}

export function MonthlyProfitView({
  today,
  incomes,
  expenses,
  productSales,
  withdrawals,
  onNavigate,
}: MonthlyProfitViewProps) {
  const [month, setMonth] = useState(today.slice(0, 7));

  const mIncomes = incomes.filter((i) => i.date.startsWith(month));
  const mSales = productSales.filter((s) => s.date.startsWith(month));
  const mExpenses = expenses.filter((e) => e.date.startsWith(month));
  const mWithdrawals = withdrawals.filter((w) => w.date.startsWith(month));

  const totalInc = mIncomes.reduce((s, i) => s + i.amount, 0);
  const totalSales = mSales.reduce((s, x) => s + x.totalPrice, 0);
  const totalComm = mIncomes.reduce((s, i) => s + i.commissionAmount, 0);
  const totalExp = mExpenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalInc + totalSales - totalComm - totalExp;

  const dailyMap = new Map<
    string,
    { date: string; income: number; sales: number; expense: number; profit: number }
  >();
  for (const inc of mIncomes) {
    const cur = dailyMap.get(inc.date) ?? {
      date: inc.date,
      income: 0,
      sales: 0,
      expense: 0,
      profit: 0,
    };
    cur.income += inc.amount;
    cur.profit += inc.amount - inc.commissionAmount;
    dailyMap.set(inc.date, cur);
  }
  for (const sale of mSales) {
    const cur = dailyMap.get(sale.date) ?? {
      date: sale.date,
      income: 0,
      sales: 0,
      expense: 0,
      profit: 0,
    };
    cur.sales += sale.totalPrice;
    cur.profit += sale.totalPrice;
    dailyMap.set(sale.date, cur);
  }
  for (const exp of mExpenses) {
    const cur = dailyMap.get(exp.date) ?? {
      date: exp.date,
      income: 0,
      sales: 0,
      expense: 0,
      profit: 0,
    };
    cur.expense += exp.amount;
    cur.profit -= exp.amount;
    dailyMap.set(exp.date, cur);
  }
  const chartData = Array.from(dailyMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">মাসিক লাভ ও হিসাব</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            মাসভিত্তিক আয়, প্রোডাক্ট বিক্রি, কমিশন, খরচ ও নিট লাভ বিশ্লেষণ
          </p>
        </div>
        <div className="flex items-center gap-2.5 no-print">
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="min-h-[38px] px-3 py-1.5 text-xs font-mono border border-slate-200 rounded-lg bg-white"
          />
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="w-9 h-9 rounded-full bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center cursor-pointer"
          >
            <Printer className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl p-5 text-white bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] shadow-sm">
          <p className="text-xs text-blue-100">মাসিক সার্ভিস ইনকাম</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">{formatTk(totalInc)}</p>
        </div>
        <div className="rounded-xl p-5 text-white bg-gradient-to-br from-[#0284C7] to-[#0369A1] shadow-sm">
          <p className="text-xs text-sky-100">মাসিক প্রোডাক্ট বিক্রি</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">{formatTk(totalSales)}</p>
        </div>
        <div className="rounded-xl p-5 text-white bg-gradient-to-br from-[#F59E0B] to-[#D97706] shadow-sm">
          <p className="text-xs text-amber-100">মাসিক কমিশন</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">{formatTk(totalComm)}</p>
        </div>
        <div className="rounded-xl p-5 text-white bg-gradient-to-br from-[#EF4444] to-[#DC2626] shadow-sm">
          <p className="text-xs text-red-100">মাসিক মোট খরচ</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">{formatTk(totalExp)}</p>
        </div>
        <div className="rounded-xl p-5 text-white bg-gradient-to-br from-[#10B981] to-[#059669] shadow-sm">
          <p className="text-xs text-emerald-100">নিট মাসিক লাভ</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">{formatTk(netProfit)}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              দৈনিক আয় ও খরচের তুলনামূলক গ্রাফ ({month})
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-500">
            উত্তোলন: {formatTk(mWithdrawals.reduce((s, w) => s + w.amount, 0))}
          </span>
        </div>

        {chartData.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">
            এই মাসে এখনো কোনো আয় বা খরচের তথ্য নেই।
          </div>
        ) : (
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="income" name="ইনকাম" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="sales" name="প্রোডাক্ট বিক্রি" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="খরচ" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
