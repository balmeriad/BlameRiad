import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  MinusCircle,
  Percent,
  Plus,
  PlusCircle,
  Scale,
  ShoppingCart,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type {
  OnlineMelaCategory,
  OnlineMelaExpense,
  OnlineMelaIncome,
  OnlineMelaSalaryRecord,
  OnlineMelaTab,
  OnlineMelaUser,
  OnlineMelaWithdrawal,
} from '../types';

export function formatTk(amount: number): string {
  return `৳ ${Number(amount || 0).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const BENGALI_DIGIT_MAP: Record<string, string> = {
  '০': '0',
  '১': '1',
  '২': '2',
  '৩': '3',
  '৪': '4',
  '৫': '5',
  '৬': '6',
  '৭': '7',
  '৮': '8',
  '৯': '9',
};

export function parseNumInput(raw: string): number {
  const normalized = raw
    .trim()
    .replace(/[০-৯]/g, (ch) => BENGALI_DIGIT_MAP[ch] ?? ch)
    .replace(/[৳%\s,]/g, '');
  if (!normalized) return Number.NaN;
  return Number(normalized);
}

export function formatDisplayDateBadge(dateStr: string): string {
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, '0');
  const month = d.toLocaleString('en-US', { month: 'short' });
  const year = d.getFullYear();
  return `${day} ${month}, ${year}`;
}

interface DashboardViewProps {
  today: string;
  isAdmin: boolean;
  users: OnlineMelaUser[];
  incomes: OnlineMelaIncome[];
  expenses: OnlineMelaExpense[];
  withdrawals: OnlineMelaWithdrawal[];
  salaryRecords: OnlineMelaSalaryRecord[];
  onQuickMarkSalaryPaid: (id: string) => Promise<void>;
  onQuickGeneratePendingSalary: (month: string) => Promise<void>;
  onNavigate: (tab: OnlineMelaTab) => void;
}

export function DashboardView({
  today,
  isAdmin,
  users,
  incomes,
  expenses,
  withdrawals,
  salaryRecords,
  onQuickMarkSalaryPaid,
  onQuickGeneratePendingSalary,
  onNavigate,
}: DashboardViewProps) {
  const [salaryMonth, setSalaryMonth] = useState(() => today.slice(0, 7));
  const [busySalaryId, setBusySalaryId] = useState<string | null>(null);
  const [generatingSalary, setGeneratingSalary] = useState(false);
  const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
  const totalCommission = incomes.reduce((sum, i) => sum + i.commissionAmount, 0);
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
  const totalWithdrawal = withdrawals.reduce((sum, w) => sum + w.amount, 0);
  const netBalance = totalIncome - totalWithdrawal - totalExpense;

  const todayIncomes = incomes.filter((i) => i.date === today);
  const todayExpenses = expenses.filter((e) => e.date === today);
  const todayIncomeSum = todayIncomes.reduce((s, i) => s + i.amount, 0);
  const todayExpenseSum = todayExpenses.reduce((s, e) => s + e.amount, 0);
  const todayBalance = todayIncomeSum - todayExpenseSum;

  const staffRows = users.map((u) => {
    const userIncs = incomes.filter((i) => i.staffId === u.id);
    const comm = userIncs.reduce((s, i) => s + i.commissionAmount, 0);
    const taken = withdrawals
      .filter((w) => w.staffId === u.id)
      .reduce((s, w) => s + w.amount, 0);
    return {
      user: u,
      jobsCount: userIncs.length,
      commission: comm,
      taken,
    };
  });

  return (
    <div className="space-y-6">
      {/* Top White Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            ড্যাশবোর্ড ওভারভিউ
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            আপনার দোকানের সামগ্রিক আর্থিক অবস্থা
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('add-income')}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4" />
            ইনকাম এন্ট্রি করুন
          </button>
          <span className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium text-slate-600 bg-slate-50 border border-slate-200 rounded-lg font-mono tabular-nums whitespace-nowrap">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {formatDisplayDateBadge(today)}
          </span>
        </div>
      </div>

      {/* 5 Gradient KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] shadow-sm">
          <Wallet className="w-10 h-10 text-white/20 absolute right-4 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-blue-100">মোট ইনকাম</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">
            {formatTk(totalIncome)}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#10B981] to-[#059669] shadow-sm">
          <Percent className="w-10 h-10 text-white/20 absolute right-4 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-emerald-100">স্টাফ কমিশন</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">
            {formatTk(totalCommission)}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#F59E0B] to-[#D97706] shadow-sm">
          <ShoppingCart className="w-10 h-10 text-white/20 absolute right-4 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-amber-100">মোট খরচ</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">
            {formatTk(totalExpense)}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#EF4444] to-[#DC2626] shadow-sm">
          <TrendingDown className="w-10 h-10 text-white/20 absolute right-4 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-red-100">মোট উত্তোলন</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">
            {formatTk(totalWithdrawal)}
          </p>
        </div>

        <div className="relative overflow-hidden rounded-xl p-5 text-white bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] shadow-sm">
          <Scale className="w-10 h-10 text-white/20 absolute right-4 bottom-3 pointer-events-none" />
          <p className="text-xs font-medium text-violet-100">নিট ব্যালেন্স</p>
          <p className="text-xl font-bold mt-2 font-mono tabular-nums">
            {formatTk(netBalance)}
          </p>
        </div>
      </div>

      {/* 3 Middle Summary Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Staff Commission Report */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              স্টাফ কমিশন রিপোর্ট
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('commission-report')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              বিস্তারিত <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 border-b border-slate-100">
                  <th className="py-2.5 px-4 font-semibold">স্টাফের নাম</th>
                  <th className="py-2.5 px-3 font-semibold text-center">মোট কাজ</th>
                  <th className="py-2.5 px-4 font-semibold text-right">মোট কমিশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staffRows.map((row) => (
                  <tr key={row.user.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-medium text-slate-800">
                      {row.user.name}
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-slate-500 text-white font-mono text-[11px] tabular-nums">
                        {row.jobsCount} টি
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-emerald-600 font-mono tabular-nums">
                      {formatTk(row.commission)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Middle: Cash Register (Today) */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              ক্যাশ রেজিস্টার (আজ)
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('cash-register')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              রেজিস্টার <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">আজকের মোট ইনকাম:</span>
              <span className="font-bold text-emerald-600 font-mono tabular-nums">
                {formatTk(todayIncomeSum)}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-slate-100">
              <span className="text-slate-500">আজকের মোট খরচ:</span>
              <span className="font-bold text-red-600 font-mono tabular-nums">
                {formatTk(todayExpenseSum)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="font-bold text-slate-800">আজকের ক্যাশ ব্যালেন্স:</span>
              <span className="font-bold text-blue-600 font-mono tabular-nums text-sm">
                {formatTk(todayBalance)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Staff Ledger Summary */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              স্টাফ লেজার সারসংক্ষেপ
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('staff-ledger')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              লেজার <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 border-b border-slate-100">
                  <th className="py-2.5 px-4 font-semibold">স্টাফ</th>
                  <th className="py-2.5 px-3 font-semibold text-right">কমিশন</th>
                  <th className="py-2.5 px-4 font-semibold text-right">উত্তোলন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {staffRows.map((row) => (
                  <tr key={row.user.id} className="hover:bg-slate-50/70">
                    <td className="py-2.5 px-4 font-medium text-slate-800">
                      {row.user.name}
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold text-emerald-600 font-mono tabular-nums">
                      {formatTk(row.commission)}
                    </td>
                    <td className="py-2.5 px-4 text-right font-semibold text-red-600 font-mono tabular-nums">
                      {formatTk(row.taken)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Admin-Only Staff Salary Status (Paid / Pending) */}
      {isAdmin && (() => {
        const activeMonth = salaryMonth || today.slice(0, 7);
        const salariedStaff = users.filter(
          (u) => u.role !== 'ownership' && u.payType === 'salary' && u.monthlySalary > 0
        );
        const monthRecords = salaryRecords.filter((r) => r.month === activeMonth);
        const paidList = monthRecords.filter((r) => r.status === 'paid');
        const pendingList = monthRecords.filter((r) => r.status === 'pending');
        const paidTotal = paidList.reduce((s, r) => s + r.amount, 0);
        const pendingTotal = pendingList.reduce((s, r) => s + r.amount, 0);
        const missingPendingCount = salariedStaff.filter(
          (u) => !monthRecords.some((r) => r.staffId === u.id)
        ).length;

        return (
          <div className="bg-white rounded-xl border border-indigo-200/80 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50/70 to-white flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Banknote className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    স্টাফ বেতন ও পেমেন্ট স্ট্যাটাস (Paid / Pending)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    শুধুমাত্র অ্যাডমিন ও ওনারশিপের জন্য — মাসিক বেতন পরিশোধ ও পেন্ডিং অবস্থা
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="month"
                  value={activeMonth}
                  onChange={(e) => setSalaryMonth(e.target.value)}
                  className="min-h-[34px] px-2.5 py-1 text-xs font-mono border border-slate-200 rounded-lg bg-white"
                />
                {missingPendingCount > 0 && (
                  <button
                    type="button"
                    disabled={generatingSalary}
                    onClick={async () => {
                      setGeneratingSalary(true);
                      try {
                        await onQuickGeneratePendingSalary(activeMonth);
                      } catch {
                        // Error toast handled by parent runMutation
                      } finally {
                        setGeneratingSalary(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    {generatingSalary
                      ? 'তৈরি হচ্ছে...'
                      : `Pending তৈরি (${missingPendingCount})`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('staff-salary')}
                  className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg cursor-pointer"
                >
                  বিস্তারিত ম্যানেজ <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center gap-4 text-xs">
              <span className="text-slate-600">
                বেতনভুক্ত স্টাফ:{' '}
                <strong className="font-mono text-slate-900">{salariedStaff.length} জন</strong>
              </span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Paid ({paidList.length}): <span className="font-mono">{formatTk(paidTotal)}</span>
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                <Clock className="w-3.5 h-3.5" />
                Pending ({pendingList.length}): <span className="font-mono">{formatTk(pendingTotal)}</span>
              </span>
            </div>

            {monthRecords.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                {salariedStaff.length > 0
                  ? `${activeMonth} মাসের বেতন তালিকা এখনো তৈরি করা হয়নি। উপরের "Pending তৈরি" বাটনে ক্লিক করুন অথবা "বিস্তারিত ম্যানেজ" এ যান।`
                  : 'এখনো কোনো স্টাফকে "মাসিক বেতন (Salary)" সিস্টেমে যুক্ত করা হয়নি। ইউজার ম্যানেজমেন্ট থেকে সেট করুন।'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                      <th className="py-2.5 px-5 font-semibold">স্টাফ</th>
                      <th className="py-2.5 px-4 font-semibold text-right">পরিমাণ</th>
                      <th className="py-2.5 px-4 font-semibold text-center">স্ট্যাটাস</th>
                      <th className="py-2.5 px-4 font-semibold">পেইড তারিখ ও সময়</th>
                      <th className="py-2.5 px-5 font-semibold text-right">অ্যাকশন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {monthRecords.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-5 font-semibold text-slate-800">
                          {rec.staffName}
                        </td>
                        <td className="py-2.5 px-4 text-right font-bold font-mono tabular-nums text-slate-900">
                          {formatTk(rec.amount)}
                        </td>
                        <td className="py-2.5 px-4 text-center">
                          {rec.status === 'paid' ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px]">
                              <CheckCircle2 className="w-3 h-3" />
                              PAID
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px]">
                              <Clock className="w-3 h-3" />
                              PENDING
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                          {rec.status === 'paid' && rec.paidDate
                            ? `${rec.paidDate} · ${rec.paidTime || ''}`
                            : 'অপেক্ষমাণ'}
                        </td>
                        <td className="py-2.5 px-5 text-right whitespace-nowrap">
                          {rec.status === 'pending' ? (
                            <button
                              type="button"
                              disabled={busySalaryId === rec.id}
                              onClick={async () => {
                                setBusySalaryId(rec.id);
                                try {
                                  await onQuickMarkSalaryPaid(rec.id);
                                } catch {
                                  // Error toast handled by parent runMutation
                                } finally {
                                  setBusySalaryId(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {busySalaryId === rec.id ? 'হচ্ছে...' : 'বেতন দিন'}
                            </button>
                          ) : (
                            <span className="text-[11px] text-emerald-700 font-medium">
                              পরিশোধিত
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })()}

      {/* Bottom 2 Columns: Recent Incomes & Recent Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-bold text-slate-900">সাম্প্রতিক ইনকামসমূহ</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('income-sheet')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              সব দেখুন
            </button>
          </div>
          {incomes.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              এখনো কোনো ইনকাম এন্ট্রি নেই। উপরের সবুজ বাটনে ক্লিক করে নতুন ইনকাম যোগ করুন।
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {incomes.slice(0, 6).map((inc) => (
                <div
                  key={inc.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 text-xs hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 truncate">
                      {inc.categoryName} ·{' '}
                      <span className="font-normal text-slate-500">{inc.staffName}</span>
                    </p>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {inc.date} · {inc.entryTime}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-emerald-600 font-mono tabular-nums">
                      {formatTk(inc.amount)}
                    </p>
                    <p className="text-[11px] text-blue-600 font-mono tabular-nums">
                      কমিশন: {formatTk(inc.commissionAmount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-red-600" />
              <h2 className="text-sm font-bold text-slate-900">সাম্প্রতিক খরচসমূহ</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('add-expense')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              সব দেখুন
            </button>
          </div>
          {expenses.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">
              এখনো কোনো খরচের রেকর্ড নেই।
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {expenses.slice(0, 6).map((exp) => (
                <div
                  key={exp.id}
                  className="px-5 py-3 flex items-center justify-between gap-3 text-xs hover:bg-slate-50/70"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 truncate">{exp.title}</p>
                    <p className="text-[11px] text-slate-400 font-mono">
                      {exp.date} · {exp.addedByName}
                    </p>
                  </div>
                  <span className="font-bold text-red-600 font-mono tabular-nums shrink-0">
                    {formatTk(exp.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface AddIncomeViewProps {
  today: string;
  currentUser: OnlineMelaUser;
  isAdmin: boolean;
  categories: OnlineMelaCategory[];
  users: OnlineMelaUser[];
  incomes: OnlineMelaIncome[];
  onCreateIncome: (payload: {
    categoryId: number;
    staffId?: number;
    amount: number;
    commissionAmount?: number | '';
    date: string;
    note: string;
  }) => Promise<void>;
}

export function AddIncomeView({
  today,
  currentUser,
  isAdmin,
  categories,
  users,
  incomes,
  onCreateIncome,
}: AddIncomeViewProps) {
  const [categoryId, setCategoryId] = useState<number>(categories[0]?.id ?? 0);
  const [staffId, setStaffId] = useState<number>(currentUser.id);
  const [amount, setAmount] = useState('');
  const [customCommission, setCustomCommission] = useState('');
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (categories.length === 0) {
      if (categoryId !== 0) setCategoryId(0);
    } else if (!categories.some((c) => c.id === categoryId)) {
      setCategoryId(categories[0].id);
    }
  }, [categories, categoryId]);

  useEffect(() => {
    if (users.length > 0 && !users.some((u) => u.id === staffId)) {
      setStaffId(users.some((u) => u.id === currentUser.id) ? currentUser.id : users[0].id);
    }
  }, [users, staffId, currentUser.id]);

  const selectedStaff = users.find((u) => u.id === staffId) ?? currentUser;
  const parsedAmount = parseNumInput(amount);
  const numericAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 ? parsedAmount : 0;
  const autoCommission =
    Math.round(((numericAmount * selectedStaff.commissionRate) / 100) * 100) / 100;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFormError(null);

    if (!categoryId) {
      setFormError('অনুগ্রহ করে কাজের ক্যাটাগরি নির্বাচন করুন।');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('সঠিক টাকার পরিমাণ (০ টাকার বেশি) লিখুন।');
      return;
    }

    let parsedComm: number | '' = '';
    if (isAdmin && customCommission.trim() !== '') {
      const c = parseNumInput(customCommission);
      if (!Number.isFinite(c) || c < 0 || c > parsedAmount) {
        setFormError('স্টাফ কমিশন ০ থেকে মোট টাকার মধ্যে হতে হবে।');
        return;
      }
      parsedComm = Math.round(c * 100) / 100;
    }

    setSaving(true);
    try {
      await onCreateIncome({
        categoryId,
        staffId: isAdmin ? staffId : currentUser.id,
        amount: Math.round(parsedAmount * 100) / 100,
        commissionAmount: parsedComm,
        date,
        note: note.trim(),
      });
      setAmount('');
      setCustomCommission('');
      setNote('');
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'ইনকাম সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setSaving(false);
    }
  };

  const todayRows = incomes.filter((i) => i.date === date);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">ইনকাম যোগ করুন</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            কাজের ক্যাটাগরি ও স্টাফ অনুযায়ী দৈনিক ইনকাম এন্ট্রি করুন
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg">
          {formatDisplayDateBadge(today)}
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-5"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 border-b border-slate-100 pb-3">
          <PlusCircle className="w-4 h-4 text-emerald-600" />
          <span>নতুন ইনকাম এন্ট্রি ফর্ম</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="om-inc-cat" className="block text-xs font-semibold text-slate-700 mb-1.5">
              কাজের ক্যাটাগরি:
            </label>
            <select
              id="om-inc-cat"
              required
              value={categoryId}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="om-inc-staff" className="block text-xs font-semibold text-slate-700 mb-1.5">
              স্টাফ নির্বাচন:
            </label>
            {isAdmin ? (
              <select
                id="om-inc-staff"
                value={staffId}
                onChange={(e) => setStaffId(Number(e.target.value))}
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.payType === 'salary'
                      ? `${u.name} (মাসিক বেতন)`
                      : `${u.name} (${u.commissionRate}%)`}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="om-inc-staff"
                type="text"
                readOnly
                value={
                  currentUser.payType === 'salary'
                    ? `${currentUser.name} (মাসিক বেতন)`
                    : `${currentUser.name} (${currentUser.commissionRate}%)`
                }
                className="w-full min-h-[40px] px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
              />
            )}
          </div>

          <div>
            <label htmlFor="om-inc-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
              তারিখ:
            </label>
            <input
              id="om-inc-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="om-inc-amt" className="block text-xs font-semibold text-slate-700 mb-1.5">
              টাকার পরিমাণ (৳):
            </label>
            <input
              id="om-inc-amt"
              type="text"
              inputMode="decimal"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="যেমন: 120"
              className="w-full min-h-[40px] px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="om-inc-comm" className="block text-xs font-semibold text-slate-700 mb-1.5">
              স্টাফ কমিশন (অটো: {formatTk(autoCommission)}):
            </label>
            <input
              id="om-inc-comm"
              type="text"
              inputMode="decimal"
              readOnly={!isAdmin}
              value={isAdmin ? customCommission : autoCommission}
              onChange={(e) => setCustomCommission(e.target.value)}
              placeholder={isAdmin ? `অটো: ${autoCommission}` : ''}
              className="w-full min-h-[40px] px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="om-inc-note" className="block text-xs font-semibold text-slate-700 mb-1.5">
              নোট (অপশনাল):
            </label>
            <input
              id="om-inc-note"
              type="text"
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="কাজের বিবরণ..."
              className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving || categories.length === 0}
          className="inline-flex items-center gap-2 min-h-[42px] px-6 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'সংরক্ষণ হচ্ছে...' : 'ইনকাম সংরক্ষণ করুন'}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">
            নির্বাচিত তারিখের ইনকামসমূহ ({date})
          </h2>
          <span className="text-xs font-mono text-emerald-700 font-semibold">
            মোট: {formatTk(todayRows.reduce((s, r) => s + r.amount, 0))}
          </span>
        </div>
        {todayRows.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            এই তারিখে এখনো কোনো ইনকাম এন্ট্রি নেই।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                  <th className="py-3 px-5 font-semibold">নং</th>
                  <th className="py-3 px-4 font-semibold">ক্যাটাগরি</th>
                  <th className="py-3 px-4 font-semibold">স্টাফ</th>
                  <th className="py-3 px-4 font-semibold">পরিমাণ</th>
                  <th className="py-3 px-4 font-semibold">কমিশন</th>
                  <th className="py-3 px-5 font-semibold">সময়</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todayRows.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{row.categoryName}</td>
                    <td className="py-3 px-4 text-slate-700">{row.staffName}</td>
                    <td className="py-3 px-4 font-bold text-emerald-600 font-mono tabular-nums">
                      {formatTk(row.amount)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-blue-600 font-mono tabular-nums">
                      {formatTk(row.commissionAmount)}
                    </td>
                    <td className="py-3 px-5 font-mono text-slate-500">{row.entryTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

interface AddExpenseViewProps {
  today: string;
  isAdmin: boolean;
  expenses: OnlineMelaExpense[];
  onCreateExpense: (payload: {
    title: string;
    amount: number;
    date: string;
    note: string;
  }) => Promise<void>;
  onDeleteExpense: (id: string) => Promise<void>;
}

export function AddExpenseView({
  today,
  isAdmin,
  expenses,
  onCreateExpense,
  onDeleteExpense,
}: AddExpenseViewProps) {
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFormError(null);
    const parsedAmount = parseNumInput(amount);
    if (!title.trim()) {
      setFormError('খরচের খাত বা বিবরণ লিখুন।');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('সঠিক টাকার পরিমাণ (০ টাকার বেশি) লিখুন।');
      return;
    }
    setSaving(true);
    try {
      await onCreateExpense({
        title: title.trim(),
        amount: Math.round(parsedAmount * 100) / 100,
        date,
        note: note.trim(),
      });
      setTitle('');
      setAmount('');
      setNote('');
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'খরচ সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900">খরচ যোগ করুন</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            দোকানের দৈনিক খরচ, বিল ও মালামাল ক্রয়ের হিসাব যুক্ত করুন
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg">
          {formatDisplayDateBadge(today)}
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-5"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-800 border-b border-slate-100 pb-3">
          <MinusCircle className="w-4 h-4 text-amber-600" />
          <span>নতুন খরচ এন্ট্রি</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="om-exp-title" className="block text-xs font-semibold text-slate-700 mb-1.5">
              খরচের খাত / বিবরণ:
            </label>
            <input
              id="om-exp-title"
              type="text"
              required
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="যেমন: পেপার ও টোনার ক্রয়"
              className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="om-exp-amount" className="block text-xs font-semibold text-slate-700 mb-1.5">
              টাকার পরিমাণ (৳):
            </label>
            <input
              id="om-exp-amount"
              type="text"
              inputMode="decimal"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full min-h-[40px] px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="om-exp-date" className="block text-xs font-semibold text-slate-700 mb-1.5">
              তারিখ:
            </label>
            <input
              id="om-exp-date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 text-sm font-mono bg-white border border-slate-200 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div>
          <label htmlFor="om-exp-note" className="block text-xs font-semibold text-slate-700 mb-1.5">
            অতিরিক্ত নোট (অপশনাল):
          </label>
          <input
            id="om-exp-note"
            type="text"
            maxLength={300}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="বিস্তারিত তথ্য..."
            className="w-full min-h-[40px] px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {formError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{formError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 min-h-[42px] px-6 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 disabled:opacity-60 rounded-lg shadow-sm transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {saving ? 'সংরক্ষণ হচ্ছে...' : 'খরচ সংরক্ষণ করুন'}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">সকল খরচের তালিকা</h2>
          <span className="text-xs font-mono font-semibold text-red-600">
            মোট খরচ: {formatTk(expenses.reduce((s, e) => s + e.amount, 0))}
          </span>
        </div>

        {expenses.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            এখনো কোনো খরচ যুক্ত করা হয়নি।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                  <th className="py-3 px-5 font-semibold">তারিখ</th>
                  <th className="py-3 px-4 font-semibold">বিবরণ</th>
                  <th className="py-3 px-4 font-semibold">নোট</th>
                  <th className="py-3 px-4 font-semibold">এন্ট্রি করেছেন</th>
                  <th className="py-3 px-4 font-semibold text-right">পরিমাণ</th>
                  {isAdmin && <th className="py-3 px-5 font-semibold text-right">অ্যাকশন</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50">
                    <td className="py-3 px-5 font-mono text-slate-600 whitespace-nowrap">
                      {exp.date}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">{exp.title}</td>
                    <td className="py-3 px-4 text-slate-500">{exp.note || '-'}</td>
                    <td className="py-3 px-4 text-slate-600">{exp.addedByName}</td>
                    <td className="py-3 px-4 text-right font-bold text-red-600 font-mono tabular-nums">
                      {formatTk(exp.amount)}
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-5 text-right">
                        <button
                          type="button"
                          onClick={() => void onDeleteExpense(exp.id).catch(() => {})}
                          aria-label={`Delete expense ${exp.title}`}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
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
        )}
      </div>
    </div>
  );
}
