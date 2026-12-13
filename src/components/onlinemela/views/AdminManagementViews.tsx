import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Banknote,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  EyeOff,
  Filter,
  History,
  List,
  Pencil,
  PlusCircle,
  Printer,
  RotateCcw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { formatDisplayDateBadge, formatTk, parseNumInput } from './DashboardAndEntries';

function compressAvatarImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ছবিটি পড়া যায়নি। অন্য ছবি নির্বাচন করুন।'));
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result.startsWith('data:image/')) {
        reject(new Error('অনুগ্রহ করে সঠিক ইমেজ ফাইল (PNG, JPG বা WebP) নির্বাচন করুন।'));
        return;
      }
      if (result.length <= 140000) {
        resolve(result);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('ছবিটি প্রসেস করা যায়নি। ছোট ছবি দিন।'));
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width || maxDim, img.height || maxDim));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('ছবি রিসাইজ করা যায়নি।'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.8);
        if (compressed.length > 155000) {
          reject(new Error('ছবিটি অনেক বড়। অনুগ্রহ করে ছোট সাইজের ছবি দিন।'));
          return;
        }
        resolve(compressed);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}
import type {
  OnlineMelaCategory,
  OnlineMelaLoginRecord,
  OnlineMelaPayType,
  OnlineMelaRole,
  OnlineMelaSalaryRecord,
  OnlineMelaSalaryStatus,
  OnlineMelaTab,
  OnlineMelaUser,
} from '../types';

interface CategoriesViewProps {
  today: string;
  categories: OnlineMelaCategory[];
  onCreateCategory: (name: string) => Promise<void>;
  onUpdateCategory: (id: number, name: string) => Promise<void>;
  onDeleteCategory: (id: number) => Promise<void>;
}

export function CategoriesView({
  today,
  categories,
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory,
}: CategoriesViewProps) {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [catError, setCatError] = useState<string | null>(null);
  const [editing, setEditing] = useState<OnlineMelaCategory | null>(null);
  const [editName, setEditName] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setCatError(null);
    if (!name.trim()) {
      setCatError('ক্যাটাগরির নাম লিখুন।');
      return;
    }
    setSaving(true);
    try {
      await onCreateCategory(name.trim());
      setName('');
    } catch (error) {
      setCatError(
        error instanceof Error ? error.message : 'ক্যাটাগরি সংরক্ষণ করা যায়নি।'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || editSaving) return;
    setEditError(null);
    if (!editName.trim()) {
      setEditError('ক্যাটাগরির নাম লিখুন।');
      return;
    }
    setEditSaving(true);
    try {
      await onUpdateCategory(editing.id, editName.trim());
      setEditing(null);
    } catch (error) {
      setEditError(
        error instanceof Error ? error.message : 'ক্যাটাগরি আপডেট করা যায়নি।'
      );
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">ক্যাটাগরি ম্যানেজমেন্ট</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            ইনকাম বা খরচের নতুন ক্যাটাগরি তৈরি ও পরিচালনা করুন
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          {formatDisplayDateBadge(today)}
        </span>
      </div>

      {/* Add Category Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <PlusCircle className="w-4 h-4 text-blue-600" />
          <span>নতুন ক্যাটাগরি যোগ করুন</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-8">
            <label htmlFor="cat-name-input" className="block text-xs font-semibold text-slate-600 mb-1.5">
              ক্যাটাগরির নাম:
            </label>
            <input
              id="cat-name-input"
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="যেমন: নতুন কম্পিউটার বিক্রি"
              className="w-full min-h-[40px] px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="md:col-span-4">
            <button
              type="submit"
              disabled={saving}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg shadow-sm cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? 'সংরক্ষণ হচ্ছে...' : 'ক্যাটাগরি সংরক্ষণ করুন'}
            </button>
          </div>
        </div>
        {catError && (
          <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{catError}</span>
          </div>
        )}
      </form>

      {/* Categories Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <List className="w-4 h-4 text-slate-700" />
          <h2 className="text-sm font-bold text-slate-900">সকল ক্যাটাগরির তালিকা</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-6 font-semibold">আইডি</th>
                <th className="py-3 px-4 font-semibold">ক্যাটাগরির নাম</th>
                <th className="py-3 px-6 font-semibold text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50">
                  <td className="py-3 px-6 font-mono text-slate-500">{cat.id}</td>
                  <td className="py-3 px-4 font-bold text-slate-800">{cat.name}</td>
                  <td className="py-3 px-6 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(cat);
                          setEditName(cat.name);
                          setEditError(null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 rounded cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        এডিট
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteCategory(cat.id).catch(() => {})}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        ডিলিট
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleUpdate}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">ক্যাটাগরি এডিট</h3>
              <button
                type="button"
                disabled={editSaving}
                onClick={() => setEditing(null)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                ক্যাটাগরির নাম:
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            {editError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{editError}</span>
              </div>
            )}
            <div className="flex items-center justify-end gap-2">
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

interface UsersManagementViewProps {
  today: string;
  currentUser: OnlineMelaUser;
  users: OnlineMelaUser[];
  onCreateUser: (payload: {
    name: string;
    email: string;
    password: string;
    role: Exclude<OnlineMelaRole, 'ownership'>;
    payType: OnlineMelaPayType;
    commissionRate: number;
    monthlySalary: number;
    avatarUrl: string;
    isPermanent?: boolean;
  }) => Promise<void>;
  onUpdateUser: (
    id: number,
    payload: {
      name: string;
      email: string;
      password?: string;
      role: Exclude<OnlineMelaRole, 'ownership'>;
      payType: OnlineMelaPayType;
      commissionRate: number;
      monthlySalary: number;
      avatarUrl?: string;
      isPermanent?: boolean;
    }
  ) => Promise<void>;
  onDeleteUser: (id: number) => Promise<void>;
}

export function UsersManagementView({
  today,
  currentUser,
  users,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
}: UsersManagementViewProps) {
  const isOwner = currentUser.role === 'ownership';
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showCreatePw, setShowCreatePw] = useState(false);
  const [role, setRole] = useState<'staff' | 'admin'>('staff');
  const [payType, setPayType] = useState<OnlineMelaPayType>('commission');
  const [commission, setCommission] = useState('0');
  const [monthlySalary, setMonthlySalary] = useState('');
  const [isPermanent, setIsPermanent] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [fileName, setFileName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [editing, setEditing] = useState<OnlineMelaUser | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [showEditPw, setShowEditPw] = useState(false);
  const [editRole, setEditRole] = useState<'staff' | 'admin'>('staff');
  const [editPayType, setEditPayType] = useState<OnlineMelaPayType>('commission');
  const [editCommission, setEditCommission] = useState('0');
  const [editMonthlySalary, setEditMonthlySalary] = useState('');
  const [editIsPermanent, setEditIsPermanent] = useState(false);
  const [editAvatarUrl, setEditAvatarUrl] = useState<string | undefined>(undefined);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setAvatarUrl('');
      setFileName('');
      return;
    }
    setCreateError(null);
    try {
      const compressed = await compressAvatarImage(file);
      setAvatarUrl(compressed);
      setFileName(file.name);
    } catch (err) {
      setAvatarUrl('');
      setFileName('');
      if (avatarInputRef.current) avatarInputRef.current.value = '';
      setCreateError(err instanceof Error ? err.message : 'ছবি আপলোড ব্যর্থ হয়েছে।');
    }
  };

  const handleEditAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditError(null);
    try {
      const compressed = await compressAvatarImage(file);
      setEditAvatarUrl(compressed);
    } catch (err) {
      e.target.value = '';
      setEditError(err instanceof Error ? err.message : 'ছবি আপলোড ব্যর্থ হয়েছে।');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreateError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const parsedCommission =
      payType === 'salary'
        ? 0
        : commission.trim() === ''
          ? 0
          : parseNumInput(commission);
    const parsedSalary =
      payType === 'commission' ? 0 : parseNumInput(monthlySalary);

    if (!cleanName || !cleanEmail) {
      setCreateError('স্টাফের নাম এবং ইমেইল / ইউজার আইডি লিখুন।');
      return;
    }
    if (password.trim().length < 4) {
      setCreateError('পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।');
      return;
    }
    if (
      payType === 'commission' &&
      (!Number.isFinite(parsedCommission) || parsedCommission < 0 || parsedCommission > 100)
    ) {
      setCreateError('কমিশন রেট অবশ্যই ০ থেকে ১০০% এর মধ্যে হতে হবে।');
      return;
    }
    if (
      payType === 'salary' &&
      (!Number.isFinite(parsedSalary) || parsedSalary <= 0)
    ) {
      setCreateError('মাসিক বেতন সিস্টেম সিলেক্ট করলে ০ এর বেশি বেতনের পরিমাণ লিখুন।');
      return;
    }

    setCreating(true);
    try {
      await onCreateUser({
        name: cleanName,
        email: cleanEmail,
        password,
        role: isOwner ? role : 'staff',
        payType,
        commissionRate:
          payType === 'commission' ? Math.round(parsedCommission * 100) / 100 : 0,
        monthlySalary:
          payType === 'salary' ? Math.round(parsedSalary * 100) / 100 : 0,
        avatarUrl,
        isPermanent,
      });
      setName('');
      setEmail('');
      setPassword('');
      setShowCreatePw(false);
      setRole('staff');
      setPayType('commission');
      setCommission('0');
      setMonthlySalary('');
      setIsPermanent(false);
      setAvatarUrl('');
      setFileName('');
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    } catch (error) {
      setCreateError(
        error instanceof Error ? error.message : 'নতুন ইউজার তৈরি করা যায়নি।'
      );
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (u: OnlineMelaUser) => {
    setEditing(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditPassword('');
    setShowEditPw(false);
    setEditRole(u.role === 'admin' ? 'admin' : 'staff');
    setEditPayType(u.payType === 'salary' ? 'salary' : 'commission');
    setEditCommission(String(u.commissionRate));
    setEditMonthlySalary(u.monthlySalary > 0 ? String(u.monthlySalary) : '');
    setEditIsPermanent(Boolean(u.isPermanent));
    setEditAvatarUrl(undefined);
    setEditError(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || editSaving) return;
    setEditError(null);

    const cleanName = editName.trim();
    const cleanEmail = editEmail.trim();
    const parsedCommission =
      editPayType === 'salary'
        ? 0
        : editCommission.trim() === ''
          ? 0
          : parseNumInput(editCommission);
    const parsedSalary =
      editPayType === 'commission' ? 0 : parseNumInput(editMonthlySalary);

    if (!cleanName || !cleanEmail) {
      setEditError('নাম এবং ইমেইল / ইউজার আইডি লিখুন।');
      return;
    }
    if (editPassword.length > 0 && editPassword.trim().length < 4) {
      setEditError('নতুন পাসওয়ার্ড দিলে কমপক্ষে ৪ অক্ষরের হতে হবে।');
      return;
    }
    if (
      editPayType === 'commission' &&
      (!Number.isFinite(parsedCommission) || parsedCommission < 0 || parsedCommission > 100)
    ) {
      setEditError('কমিশন রেট অবশ্যই ০ থেকে ১০০% এর মধ্যে হতে হবে।');
      return;
    }
    if (
      editPayType === 'salary' &&
      (!Number.isFinite(parsedSalary) || parsedSalary <= 0)
    ) {
      setEditError('মাসিক বেতন সিস্টেম সিলেক্ট করলে ০ এর বেশি বেতনের পরিমাণ লিখুন।');
      return;
    }

    setEditSaving(true);
    try {
      await onUpdateUser(editing.id, {
        name: cleanName,
        email: cleanEmail,
        password: editPassword.length > 0 ? editPassword : undefined,
        role: isOwner ? editRole : 'staff',
        payType: editPayType,
        commissionRate:
          editPayType === 'commission' ? Math.round(parsedCommission * 100) / 100 : 0,
        monthlySalary:
          editPayType === 'salary' ? Math.round(parsedSalary * 100) / 100 : 0,
        avatarUrl: editAvatarUrl,
        isPermanent: isOwner ? editIsPermanent : undefined,
      });
      setEditing(null);
    } catch (error) {
      setEditError(
        error instanceof Error ? error.message : 'ইউজার তথ্য আপডেট করা যায়নি।'
      );
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">ইউজার ও স্টাফ রোল ম্যানেজমেন্ট</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            নতুন স্টাফের রোল, শতকরা কমিশন (%) অথবা মাসিক বেতন সিস্টেম নির্ধারণ করুন (শুধু অ্যাডমিন)
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          {formatDisplayDateBadge(today)}
        </span>
      </div>

      {/* Add User Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-5"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <UserPlus className="w-4 h-4 text-blue-600" />
          <span>নতুন স্টাফ বা ইউজার যোগ করুন</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">নাম:</label>
            <input
              type="text"
              required
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="স্টাফের নাম"
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              ইমেইল / ইউজার আইডি:
            </label>
            <input
              type="text"
              required
              maxLength={120}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@shop.com বা ইউজার আইডি"
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              পাসওয়ার্ড:
            </label>
            <div className="relative">
              <input
                type={showCreatePw ? 'text' : 'password'}
                required
                minLength={4}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="কমপক্ষে ৪ অক্ষর"
                className="w-full min-h-[40px] pl-3 pr-10 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowCreatePw((prev) => !prev)}
                aria-label={showCreatePw ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                {showCreatePw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              রোল (Role):
            </label>
            <select
              value={isOwner ? role : 'staff'}
              disabled={!isOwner}
              onChange={(e) => setRole(e.target.value === 'admin' ? 'admin' : 'staff')}
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white disabled:bg-slate-50"
            >
              <option value="staff">স্টাফ (Staff)</option>
              {isOwner && <option value="admin">অ্যাডমিন (Admin)</option>}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              বেতন / কমিশন সিস্টেম:
            </label>
            <select
              value={payType}
              onChange={(e) =>
                setPayType(e.target.value === 'salary' ? 'salary' : 'commission')
              }
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="commission">শতকরা কমিশন (%)</option>
              <option value="salary">মাসিক বেতন (Salary ৳)</option>
            </select>
          </div>
          {payType === 'commission' ? (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                কমিশন (%):
              </label>
              <input
                type="text"
                inputMode="decimal"
                value={commission}
                onChange={(e) => setCommission(e.target.value)}
                placeholder="যেমন: 20"
                className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                মাসিক বেতন (৳):
              </label>
              <input
                type="text"
                inputMode="decimal"
                required
                value={monthlySalary}
                onChange={(e) => setMonthlySalary(e.target.value)}
                placeholder="যেমন: 10000"
                className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-indigo-300 bg-indigo-50/40 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}
        </div>

        <div className="max-w-md space-y-2">
          <label className="block text-xs font-semibold text-slate-700">
            প্রোফাইল ছবি (অপশনাল):
          </label>
          <div className="flex items-center gap-3">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => void handleAvatarChange(e)}
              className="block w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded file:border file:border-slate-200 file:text-xs file:font-medium file:bg-slate-50 file:text-slate-700 hover:file:bg-slate-100 border border-slate-200 rounded-lg p-1"
            />
            {avatarUrl && (
              <img
                src={avatarUrl}
                alt="Preview"
                className="w-10 h-10 rounded-full object-cover border border-slate-200 shrink-0"
              />
            )}
          </div>
          {fileName && avatarUrl && (
            <div className="flex items-center gap-2 text-[11px] text-emerald-700">
              <span>প্রস্তুত: {fileName}</span>
              <button
                type="button"
                onClick={() => {
                  setAvatarUrl('');
                  setFileName('');
                  if (avatarInputRef.current) avatarInputRef.current.value = '';
                }}
                className="text-red-600 hover:underline cursor-pointer"
              >
                মুছুন
              </button>
            </div>
          )}
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isPermanent}
            onChange={(e) => setIsPermanent(e.target.checked)}
            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>পার্মানেন্ট ইউজার (Permanent Staff — ডিলিট বা রিসেটে মুছে যাবে না)</span>
        </label>

        {createError && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{createError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={creating}
          className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-60 rounded-lg shadow-sm cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {creating ? 'সংরক্ষণ হচ্ছে...' : 'ইউজার সেভ করুন'}
        </button>
      </form>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-700" />
          <h2 className="text-sm font-bold text-slate-900">সকল স্টাফ ও ইউজারগণের তালিকা</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-4 font-semibold">ছবি</th>
                <th className="py-3 px-3 font-semibold">আইডি</th>
                <th className="py-3 px-4 font-semibold">নাম</th>
                <th className="py-3 px-4 font-semibold">ইমেইল</th>
                <th className="py-3 px-4 font-semibold">রোল</th>
                <th className="py-3 px-4 font-semibold">বেতন / কমিশন সিস্টেম</th>
                <th className="py-3 px-5 font-semibold text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isSelf = u.id === currentUser.id;
                const isOwnershipAccount = u.role === 'ownership';
                const canModify =
                  !isOwnershipAccount && (isOwner || u.role === 'staff');

                return (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      {u.avatarUrl ? (
                        <img
                          src={u.avatarUrl}
                          alt={u.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-500 text-white font-bold flex items-center justify-center uppercase text-xs">
                          {u.name.slice(0, 1)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-500">{u.id}</td>
                    <td className="py-3 px-4 font-bold text-slate-800">
                      <div className="flex flex-col">
                        <span>{u.name}</span>
                        {(u.isPermanent || u.hasPassword === false) && (
                          <span className="text-[11px] font-normal text-slate-500 mt-0.5">
                            {u.isPermanent ? 'Permanent User' : ''}
                            {u.isPermanent && u.hasPassword === false ? ' · ' : ''}
                            {u.hasPassword === false ? (
                              <span className="text-amber-700 font-medium">
                                পাসওয়ার্ড সেট করুন
                              </span>
                            ) : null}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">{u.email}</td>
                    <td className="py-3 px-4">
                      {isOwnershipAccount ? (
                        <span className="inline-block px-2.5 py-0.5 rounded bg-indigo-600 text-white font-bold text-[10px] uppercase">
                          OWNERSHIP
                        </span>
                      ) : u.role === 'admin' ? (
                        <span className="inline-block px-2.5 py-0.5 rounded bg-red-600 text-white font-bold text-[10px] uppercase">
                          ADMIN
                        </span>
                      ) : (
                        <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-600 text-white font-bold text-[10px] uppercase">
                          STAFF
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums">
                      {u.payType === 'salary' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 font-semibold text-[11px]">
                          বেতন: {formatTk(u.monthlySalary)}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 font-semibold text-[11px]">
                          কমিশন: {u.commissionRate.toFixed(2)}%
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        {canModify && (
                          <button
                            type="button"
                            onClick={() => openEdit(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 rounded cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            এডিট
                          </button>
                        )}
                        {isSelf ? (
                          <span className="inline-block px-2.5 py-1 rounded bg-slate-600 text-white text-[10px] font-semibold">
                            নিজেই লগইন আছেন
                          </span>
                        ) : isOwnershipAccount ? (
                          <span className="inline-block px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                            Protected
                          </span>
                        ) : u.isPermanent ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold">
                            <ShieldCheck className="w-3 h-3 text-indigo-600" />
                            Permanent
                          </span>
                        ) : (
                          canModify && (
                            <button
                              type="button"
                              onClick={() => void onDeleteUser(u.id).catch(() => {})}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-red-600 border border-red-200 hover:bg-red-50 rounded cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              ডিলিট
                            </button>
                          )
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit User Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                ইউজার তথ্য আপডেট ({editing.name})
              </h3>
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">নাম:</label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full min-h-[38px] px-3 py-1.5 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  ইমেইল / ইউজার আইডি:
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full min-h-[38px] px-3 py-1.5 text-sm border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নতুন পাসওয়ার্ড (পরিবর্তন না করলে খালি রাখুন):
                </label>
                <div className="relative">
                  <input
                    type={showEditPw ? 'text' : 'password'}
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="অপরিবর্তিত রাখতে খালি রাখুন"
                    className="w-full min-h-[38px] pl-3 pr-10 py-1.5 text-sm border border-slate-200 rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPw((prev) => !prev)}
                    aria-label={showEditPw ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showEditPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    রোল:
                  </label>
                  <select
                    disabled={!isOwner}
                    value={editRole}
                    onChange={(e) =>
                      setEditRole(e.target.value === 'admin' ? 'admin' : 'staff')
                    }
                    className="w-full min-h-[38px] px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white disabled:bg-slate-50"
                  >
                    <option value="staff">স্টাফ (Staff)</option>
                    {isOwner && <option value="admin">অ্যাডমিন (Admin)</option>}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    বেতন / কমিশন সিস্টেম:
                  </label>
                  <select
                    value={editPayType}
                    onChange={(e) =>
                      setEditPayType(e.target.value === 'salary' ? 'salary' : 'commission')
                    }
                    className="w-full min-h-[38px] px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="commission">কমিশন (%)</option>
                    <option value="salary">মাসিক বেতন (৳)</option>
                  </select>
                </div>
              </div>
              <div>
                {editPayType === 'commission' ? (
                  <>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      কমিশন (%):
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={editCommission}
                      onChange={(e) => setEditCommission(e.target.value)}
                      className="w-full min-h-[38px] px-3 py-1.5 text-sm font-mono border border-slate-200 rounded-lg"
                    />
                  </>
                ) : (
                  <>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      মাসিক বেতন (৳):
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      required
                      value={editMonthlySalary}
                      onChange={(e) => setEditMonthlySalary(e.target.value)}
                      placeholder="যেমন: 10000"
                      className="w-full min-h-[38px] px-3 py-1.5 text-sm font-mono border border-indigo-300 bg-indigo-50/40 rounded-lg"
                    />
                  </>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  প্রোফাইল ছবি পরিবর্তন (অপশনাল):
                </label>
                <div className="flex items-center gap-2.5">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handleEditAvatarChange(e)}
                    className="block w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded file:border file:border-slate-200 file:text-xs file:bg-slate-50 file:text-slate-700 border border-slate-200 rounded-lg p-1"
                  />
                  {(editAvatarUrl !== undefined ? editAvatarUrl : editing.avatarUrl) && (
                    <button
                      type="button"
                      onClick={() => setEditAvatarUrl('')}
                      className="text-[11px] text-red-600 hover:underline whitespace-nowrap cursor-pointer"
                    >
                      মুছুন
                    </button>
                  )}
                </div>
              </div>
              {isOwner && (
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={editIsPermanent}
                    onChange={(e) => setEditIsPermanent(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>পার্মানেন্ট ইউজার (Permanent Staff)</span>
                </label>
              )}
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
                {editSaving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

interface StaffSalaryViewProps {
  today: string;
  users: OnlineMelaUser[];
  salaryRecords: OnlineMelaSalaryRecord[];
  onCreateSalary: (payload: {
    staffId: number;
    month: string;
    amount: number;
    status: OnlineMelaSalaryStatus;
    paidDate?: string;
    paidTime?: string;
    note: string;
  }) => Promise<void>;
  onGeneratePending: (month: string) => Promise<void>;
  onUpdateSalary: (
    id: string,
    payload: {
      amount?: number;
      status?: OnlineMelaSalaryStatus;
      paidDate?: string;
      paidTime?: string;
      month?: string;
      note?: string;
    }
  ) => Promise<void>;
  onDeleteSalary: (id: string) => Promise<void>;
}

export function StaffSalaryView({
  today,
  users,
  salaryRecords,
  onCreateSalary,
  onGeneratePending,
  onUpdateSalary,
  onDeleteSalary,
}: StaffSalaryViewProps) {
  const defaultMonth = today.slice(0, 7);
  const eligibleStaff = users.filter((u) => u.role !== 'ownership');
  const salariedStaff = eligibleStaff.filter(
    (u) => u.payType === 'salary' && u.monthlySalary > 0
  );

  const [filterMonth, setFilterMonth] = useState(defaultMonth);
  const [filterStatus, setFilterStatus] = useState<'all' | OnlineMelaSalaryStatus>('all');
  const [filterStaffId, setFilterStaffId] = useState<string>('all');

  const initialStaff = salariedStaff[0] ?? eligibleStaff[0];
  const [staffId, setStaffId] = useState<number>(initialStaff?.id ?? 0);
  const [month, setMonth] = useState(defaultMonth);
  const [amount, setAmount] = useState(
    initialStaff && initialStaff.payType === 'salary' && initialStaff.monthlySalary > 0
      ? String(initialStaff.monthlySalary)
      : ''
  );
  const [status, setStatus] = useState<OnlineMelaSalaryStatus>('pending');
  const [paidDate, setPaidDate] = useState(today);
  const [paidTime, setPaidTime] = useState('');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [busySalaryId, setBusySalaryId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [editing, setEditing] = useState<OnlineMelaSalaryRecord | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editMonth, setEditMonth] = useState(defaultMonth);
  const [editStatus, setEditStatus] = useState<OnlineMelaSalaryStatus>('pending');
  const [editPaidDate, setEditPaidDate] = useState(today);
  const [editPaidTime, setEditPaidTime] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    if (eligibleStaff.length === 0) {
      if (staffId !== 0) setStaffId(0);
    } else if (!eligibleStaff.some((u) => u.id === staffId)) {
      const preferred = salariedStaff[0] ?? eligibleStaff[0];
      setStaffId(preferred.id);
      if (preferred.payType === 'salary' && preferred.monthlySalary > 0) {
        setAmount(String(preferred.monthlySalary));
      }
    }
  }, [eligibleStaff, salariedStaff, staffId]);

  const handleStaffSelect = (nextId: number) => {
    setStaffId(nextId);
    const chosen = eligibleStaff.find((u) => u.id === nextId);
    if (chosen && chosen.payType === 'salary' && chosen.monthlySalary > 0) {
      setAmount(String(chosen.monthlySalary));
    } else {
      setAmount('');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFormError(null);

    const parsedAmount = parseNumInput(amount);
    if (!staffId) {
      setFormError('স্টাফ নির্বাচন করুন।');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('সঠিক বেতনের পরিমাণ লিখুন (০ এর বেশি)।');
      return;
    }

    setSaving(true);
    try {
      await onCreateSalary({
        staffId,
        month,
        amount: Math.round(parsedAmount * 100) / 100,
        status,
        paidDate: status === 'paid' ? paidDate || today : undefined,
        paidTime: status === 'paid' && paidTime.trim() ? paidTime.trim() : undefined,
        note: note.trim(),
      });
      setNote('');
      setPaidTime('');
      setStatus('pending');
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'বেতনের এন্ট্রি সংরক্ষণ করা যায়নি।'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleGeneratePending = async () => {
    if (generating) return;
    setGenerating(true);
    setFormError(null);
    try {
      await onGeneratePending(filterMonth || defaultMonth);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'পেন্ডিং বেতন তালিকা তৈরি করা যায়নি।'
      );
    } finally {
      setGenerating(false);
    }
  };

  const openEdit = (rec: OnlineMelaSalaryRecord) => {
    setEditing(rec);
    setEditAmount(String(rec.amount));
    setEditMonth(rec.month);
    setEditStatus(rec.status);
    setEditPaidDate(rec.paidDate || today);
    setEditPaidTime(rec.paidTime || '');
    setEditNote(rec.note || '');
    setEditError(null);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || editSaving) return;
    setEditError(null);

    const parsedAmount = parseNumInput(editAmount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setEditError('সঠিক বেতনের পরিমাণ লিখুন (০ এর বেশি)।');
      return;
    }

    setEditSaving(true);
    try {
      await onUpdateSalary(editing.id, {
        amount: Math.round(parsedAmount * 100) / 100,
        month: editMonth,
        status: editStatus,
        paidDate: editStatus === 'paid' ? editPaidDate || today : undefined,
        paidTime: editStatus === 'paid' && editPaidTime.trim() ? editPaidTime.trim() : undefined,
        note: editNote.trim(),
      });
      setEditing(null);
    } catch (error) {
      setEditError(
        error instanceof Error ? error.message : 'বেতনের রেকর্ড আপডেট করা যায়নি।'
      );
    } finally {
      setEditSaving(false);
    }
  };

  const monthFilteredForKpi = filterMonth
    ? salaryRecords.filter((r) => r.month === filterMonth)
    : salaryRecords;
  const totalSalarySum = monthFilteredForKpi.reduce((s, r) => s + r.amount, 0);
  const paidRows = monthFilteredForKpi.filter((r) => r.status === 'paid');
  const pendingRows = monthFilteredForKpi.filter((r) => r.status === 'pending');
  const paidSum = paidRows.reduce((s, r) => s + r.amount, 0);
  const pendingSum = pendingRows.reduce((s, r) => s + r.amount, 0);

  const visibleRecords = salaryRecords.filter((r) => {
    if (filterMonth && r.month !== filterMonth) return false;
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (filterStaffId !== 'all' && String(r.staffId) !== filterStaffId) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            স্টাফ বেতন ও পেমেন্ট ম্যানেজমেন্ট
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            বেতনভুক্ত স্টাফদের মাসিক বেতন Paid / Pending হিসাব এবং তারিখ ও সময় সংরক্ষণ করুন (শুধু অ্যাডমিন)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={generating || salariedStaff.length === 0}
            onClick={() => void handleGeneratePending()}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg shadow-sm cursor-pointer"
          >
            <Banknote className="w-4 h-4" />
            {generating
              ? 'তৈরি হচ্ছে...'
              : `${filterMonth || defaultMonth} এর Pending বেতন তৈরি করুন`}
          </button>
          <span className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded-lg">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            {formatDisplayDateBadge(today)}
          </span>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl p-5 bg-gradient-to-br from-indigo-600 to-blue-700 text-white shadow-sm">
          <p className="text-xs text-indigo-100 font-medium">
            মোট ধার্য বেতন ({filterMonth || 'সব মাস'})
          </p>
          <p className="text-xl font-bold font-mono tabular-nums mt-2">
            {formatTk(totalSalarySum)}
          </p>
        </div>
        <div className="rounded-xl p-5 bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-sm">
          <p className="text-xs text-emerald-100 font-medium">
            পরিশোধিত (Paid · {paidRows.length} জন)
          </p>
          <p className="text-xl font-bold font-mono tabular-nums mt-2">
            {formatTk(paidSum)}
          </p>
        </div>
        <div className="rounded-xl p-5 bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm">
          <p className="text-xs text-amber-100 font-medium">
            বকেয়া (Pending · {pendingRows.length} জন)
          </p>
          <p className="text-xl font-bold font-mono tabular-nums mt-2">
            {formatTk(pendingSum)}
          </p>
        </div>
        <div className="rounded-xl p-5 bg-white border border-slate-200/80 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">মাসিক বেতনভুক্ত স্টাফ</p>
          <p className="text-xl font-bold text-slate-900 font-mono tabular-nums mt-2">
            {salariedStaff.length} জন
          </p>
          <p className="text-[11px] text-slate-400 mt-1">
            মোট স্টাফ: {eligibleStaff.length} জন
          </p>
        </div>
      </div>

      {/* Add Manual Salary Record */}
      <form
        onSubmit={handleCreate}
        className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
          <PlusCircle className="w-4 h-4 text-indigo-600" />
          <span>নতুন স্টাফ বেতন এন্ট্রি (Paid বা Pending)</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              স্টাফ নির্বাচন:
            </label>
            <select
              value={staffId}
              onChange={(e) => handleStaffSelect(Number(e.target.value))}
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              {eligibleStaff.length === 0 ? (
                <option value={0}>কোনো স্টাফ নেই</option>
              ) : (
                eligibleStaff.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}{' '}
                    {u.payType === 'salary'
                      ? `(বেতন: ৳${u.monthlySalary})`
                      : `(কমিশন: ${u.commissionRate}%)`}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              বেতনের মাস:
            </label>
            <input
              type="month"
              required
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              বেতনের পরিমাণ (৳):
            </label>
            <input
              type="text"
              inputMode="decimal"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="যেমন: 10000"
              className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              পেমেন্ট স্ট্যাটাস:
            </label>
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value === 'paid' ? 'paid' : 'pending')
              }
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
            >
              <option value="pending">Pending (বকেয়া)</option>
              <option value="paid">Paid (পরিশোধিত)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {status === 'paid' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  পেমেন্টের তারিখ (Paid Date):
                </label>
                <input
                  type="date"
                  value={paidDate}
                  onChange={(e) => setPaidDate(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  পেমেন্টের সময় (অপশনাল — ফাঁকা রাখলে অটো সময়):
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={paidTime}
                  onChange={(e) => setPaidTime(e.target.value)}
                  placeholder="যেমন: 04:30 PM (ফাঁকা রাখলে বর্তমান সময়)"
                  className="w-full min-h-[40px] px-3 py-2 text-sm font-mono border border-slate-200 rounded-lg"
                />
              </div>
            </>
          )}
          <div className={status === 'paid' ? '' : 'md:col-span-3'}>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              নোট (অপশনাল):
            </label>
            <input
              type="text"
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="যেমন: বোনাসসহ / বিকাশ / ক্যাশ পেমেন্ট"
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg"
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
          disabled={saving || eligibleStaff.length === 0}
          className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 rounded-lg shadow-sm cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          {saving ? 'সংরক্ষণ হচ্ছে...' : 'বেতন এন্ট্রি সংরক্ষণ করুন'}
        </button>
      </form>

      {/* Filters & Salary Table */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Banknote className="w-4 h-4 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">
              স্টাফ বেতন পেইড ও পেন্ডিং তালিকা
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="min-h-[34px] px-2.5 py-1 text-xs font-mono border border-slate-200 rounded-lg"
            />
            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(
                  e.target.value === 'paid'
                    ? 'paid'
                    : e.target.value === 'pending'
                      ? 'pending'
                      : 'all'
                )
              }
              className="min-h-[34px] px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="all">সকল স্ট্যাটাস</option>
              <option value="paid">শুধু Paid (পরিশোধিত)</option>
              <option value="pending">শুধু Pending (বকেয়া)</option>
            </select>
            <select
              value={filterStaffId}
              onChange={(e) => setFilterStaffId(e.target.value)}
              className="min-h-[34px] px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-white"
            >
              <option value="all">সকল স্টাফ</option>
              {eligibleStaff.map((u) => (
                <option key={u.id} value={String(u.id)}>
                  {u.name}
                </option>
              ))}
            </select>
            {(filterMonth || filterStatus !== 'all' || filterStaffId !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setFilterMonth('');
                  setFilterStatus('all');
                  setFilterStaffId('all');
                }}
                className="px-2.5 py-1 text-xs font-semibold text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
              >
                সব মাস দেখুন
              </button>
            )}
          </div>
        </div>

        {visibleRecords.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            নির্বাচিত ফিল্টারে কোনো বেতনের রেকর্ড পাওয়া যায়নি।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                  <th className="py-3 px-5 font-semibold">মাস</th>
                  <th className="py-3 px-4 font-semibold">স্টাফের নাম</th>
                  <th className="py-3 px-4 font-semibold text-right">বেতনের পরিমাণ</th>
                  <th className="py-3 px-4 font-semibold text-center">স্ট্যাটাস</th>
                  <th className="py-3 px-4 font-semibold">পেইড তারিখ ও সময়</th>
                  <th className="py-3 px-4 font-semibold">নোট / পরিশোধকারী</th>
                  <th className="py-3 px-5 font-semibold text-right">অ্যাকশন</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleRecords.map((rec) => {
                  const staffUser = users.find((u) => u.id === rec.staffId);
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50">
                      <td className="py-3 px-5 font-mono font-semibold text-slate-700 whitespace-nowrap">
                        {rec.month}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-800">{rec.staffName}</p>
                        <p className="text-[11px] text-slate-400">
                          {staffUser?.payType === 'salary'
                            ? `মাসিক বেতন: ${formatTk(staffUser.monthlySalary)}`
                            : staffUser
                              ? `কমিশন: ${staffUser.commissionRate}%`
                              : 'স্টাফ'}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-right font-bold font-mono tabular-nums text-slate-900 whitespace-nowrap">
                        {formatTk(rec.amount)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {rec.status === 'paid' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-bold text-[11px]">
                            <CheckCircle2 className="w-3 h-3" />
                            PAID
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[11px]">
                            <Clock className="w-3 h-3" />
                            PENDING
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 whitespace-nowrap">
                        {rec.status === 'paid' && rec.paidDate ? (
                          <div>
                            <p className="font-semibold text-emerald-700">{rec.paidDate}</p>
                            <p className="text-[11px] text-slate-500">{rec.paidTime || '-'}</p>
                          </div>
                        ) : (
                          <span className="text-amber-700 font-sans text-[11px]">
                            অপেক্ষমাণ (Pending)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-[220px]">
                        <p className="truncate">{rec.note || '-'}</p>
                        {rec.paidByName && (
                          <p className="text-[11px] text-slate-400">
                            পরিশোধ: {rec.paidByName}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {rec.status === 'pending' && (
                            <button
                              type="button"
                              disabled={busySalaryId === rec.id}
                              onClick={async () => {
                                setBusySalaryId(rec.id);
                                try {
                                  await onUpdateSalary(rec.id, { status: 'paid' });
                                } catch {
                                  // Error toast handled by parent runMutation
                                } finally {
                                  setBusySalaryId(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded cursor-pointer"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {busySalaryId === rec.id ? 'হচ্ছে...' : 'বেতন দিন (Paid)'}
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busySalaryId === rec.id}
                            onClick={() => openEdit(rec)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-600 border border-blue-200 hover:bg-blue-50 disabled:opacity-50 rounded cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            এডিট
                          </button>
                          <button
                            type="button"
                            disabled={busySalaryId === rec.id}
                            onClick={async () => {
                              setBusySalaryId(rec.id);
                              try {
                                await onDeleteSalary(rec.id);
                              } catch {
                                // Error toast handled by parent runMutation
                              } finally {
                                setBusySalaryId(null);
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-red-600 border border-red-200 hover:bg-red-50 disabled:opacity-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            ডিলিট
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Salary Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                বেতন তথ্য আপডেট ({editing.staffName})
              </h3>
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    মাস:
                  </label>
                  <input
                    type="month"
                    required
                    value={editMonth}
                    onChange={(e) => setEditMonth(e.target.value)}
                    className="w-full min-h-[38px] px-3 py-1.5 text-sm font-mono border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    বেতনের পরিমাণ (৳):
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="w-full min-h-[38px] px-3 py-1.5 text-sm font-mono border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  পেমেন্ট স্ট্যাটাস:
                </label>
                <select
                  value={editStatus}
                  onChange={(e) =>
                    setEditStatus(e.target.value === 'paid' ? 'paid' : 'pending')
                  }
                  className="w-full min-h-[38px] px-3 py-1.5 text-sm border border-slate-200 rounded-lg bg-white"
                >
                  <option value="pending">Pending (বকেয়া)</option>
                  <option value="paid">Paid (পরিশোধিত)</option>
                </select>
              </div>

              {editStatus === 'paid' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      পেইড তারিখ:
                    </label>
                    <input
                      type="date"
                      value={editPaidDate}
                      onChange={(e) => setEditPaidDate(e.target.value)}
                      className="w-full min-h-[38px] px-3 py-1.5 text-sm font-mono border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      পেইড সময়:
                    </label>
                    <input
                      type="text"
                      maxLength={32}
                      value={editPaidTime}
                      onChange={(e) => setEditPaidTime(e.target.value)}
                      placeholder="ফাঁকা রাখলে বর্তমান সময়"
                      className="w-full min-h-[38px] px-3 py-1.5 text-sm font-mono border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  নোট:
                </label>
                <input
                  type="text"
                  maxLength={300}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  className="w-full min-h-[38px] px-3 py-1.5 text-sm border border-slate-200 rounded-lg"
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
                {editSaving ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const SHIFT_START_MIN = 10 * 60; // 10:00 AM (সকাল ১০টা)
const SHIFT_END_MIN = 19 * 60; // 07:00 PM (রাত ৭টা)

function parseDhakaStampMinutes(stamp: string | null | undefined): number | null {
  if (!stamp) return null;
  const match = stamp.trim().match(/^\d{4}-\d{2}-\d{2}[ T](\d{2}):(\d{2})/);
  if (!match) return null;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
  return hh * 60 + mm;
}

function getCurrentDhakaMinutes(): number {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }
  const hh = Number(map.hour === '24' ? 0 : map.hour || 0);
  const mm = Number(map.minute || 0);
  return hh * 60 + mm;
}

function formatMinutes12h(totalMins: number): string {
  const normalized = ((totalMins % 1440) + 1440) % 1440;
  const hh24 = Math.floor(normalized / 60);
  const mm = normalized % 60;
  const period = hh24 >= 12 ? 'PM' : 'AM';
  const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
  return `${String(hh12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${period}`;
}

function formatShiftDurationBn(totalMinutes: number): string {
  const safe = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  return `${hours} ঘন্টা ${mins} মিনিট`;
}

function enumerateDatesInclusive(startDate: string, endDate: string): string[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(endDate)) {
    return [];
  }
  if (startDate > endDate) return [];
  const start = new Date(`${startDate}T12:00:00Z`);
  const end = new Date(`${endDate}T12:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];
  const result: string[] = [];
  const cursor = new Date(start.getTime());
  let guard = 0;
  while (cursor <= end && guard < 120) {
    result.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    guard += 1;
  }
  return result;
}

interface ComputedDailyAttendance {
  user: OnlineMelaUser;
  date: string;
  loginCount: number;
  firstLoginTime: string | null;
  lastLoginTime: string | null;
  lastLogoutTime: string | null;
  isActiveNow: boolean;
  lateMinutes: number;
  countedDutyMinutes: number;
  status: 'on-time' | 'late' | 'absent';
}

function computeUserDayAttendance(
  user: OnlineMelaUser,
  dateStr: string,
  todayStr: string,
  records: OnlineMelaLoginRecord[],
  nowDhakaMins: number
): ComputedDailyAttendance {
  const dayLogs = records
    .filter((r) => r.userId === user.id && r.loginDate === dateStr)
    .slice()
    .sort((a, b) => a.loginAt.localeCompare(b.loginAt));

  if (dayLogs.length === 0) {
    return {
      user,
      date: dateStr,
      loginCount: 0,
      firstLoginTime: null,
      lastLoginTime: null,
      lastLogoutTime: null,
      isActiveNow: false,
      lateMinutes: 0,
      countedDutyMinutes: 0,
      status: 'absent',
    };
  }

  const firstLog = dayLogs[0];
  const lastLog = dayLogs[dayLogs.length - 1];
  const firstMin = parseDhakaStampMinutes(firstLog.loginAt);
  const lastLoginMin = parseDhakaStampMinutes(lastLog.loginAt);

  let latestLogoutSameDayMin: number | null = null;
  for (const log of dayLogs) {
    if (!log.logoutAt) continue;
    if (log.logoutAt.startsWith(dateStr)) {
      const m = parseDhakaStampMinutes(log.logoutAt);
      if (m !== null && (latestLogoutSameDayMin === null || m > latestLogoutSameDayMin)) {
        latestLogoutSameDayMin = m;
      }
    } else if (log.logoutAt > `${dateStr} 23:59:59`) {
      latestLogoutSameDayMin = SHIFT_END_MIN;
    }
  }

  const isActiveNow = dayLogs.some((r) => r.logoutAt === null);

  let countedDutyMinutes = 0;
  let lateMinutes = 0;
  if (firstMin !== null && lastLoginMin !== null) {
    lateMinutes = firstMin > SHIFT_START_MIN ? firstMin - SHIFT_START_MIN : 0;
    const endCandidates = [lastLoginMin];
    if (latestLogoutSameDayMin !== null) {
      endCandidates.push(latestLogoutSameDayMin);
    }
    if (isActiveNow && dateStr === todayStr) {
      endCandidates.push(Math.min(nowDhakaMins, SHIFT_END_MIN));
    }
    const effectiveEndMin = Math.max(...endCandidates);
    const clampedStart = Math.max(SHIFT_START_MIN, Math.min(SHIFT_END_MIN, firstMin));
    const clampedEnd = Math.max(SHIFT_START_MIN, Math.min(SHIFT_END_MIN, effectiveEndMin));
    countedDutyMinutes = Math.max(0, clampedEnd - clampedStart);
  }

  return {
    user,
    date: dateStr,
    loginCount: dayLogs.length,
    firstLoginTime: firstMin !== null ? formatMinutes12h(firstMin) : null,
    lastLoginTime: lastLoginMin !== null ? formatMinutes12h(lastLoginMin) : null,
    lastLogoutTime:
      latestLogoutSameDayMin !== null ? formatMinutes12h(latestLogoutSameDayMin) : null,
    isActiveNow,
    lateMinutes,
    countedDutyMinutes,
    status: lateMinutes > 0 ? 'late' : 'on-time',
  };
}

interface AttendanceViewProps {
  today: string;
  users: OnlineMelaUser[];
  records: OnlineMelaLoginRecord[];
  onNavigate: (tab: OnlineMelaTab) => void;
}

export function AttendanceView({ today, users, records, onNavigate }: AttendanceViewProps) {
  const [viewMode, setViewMode] = useState<'daily' | 'range'>('daily');
  const [selectedDate, setSelectedDate] = useState(today);
  const [rangeStart, setRangeStart] = useState(`${today.slice(0, 7)}-01`);
  const [rangeEnd, setRangeEnd] = useState(today);
  const [staffScope, setStaffScope] = useState<'all' | 'permanent' | 'staff'>('all');

  const nowDhakaMins = getCurrentDhakaMinutes();

  const trackedUsers = users
    .filter((u) => {
      if (u.role === 'ownership') return false;
      if (staffScope === 'permanent') return Boolean(u.isPermanent);
      if (staffScope === 'staff') return u.role === 'staff';
      return true;
    })
    .sort((a, b) => {
      if (Boolean(a.isPermanent) !== Boolean(b.isPermanent)) {
        return a.isPermanent ? -1 : 1;
      }
      return a.id - b.id;
    });

  const dailyRows = trackedUsers.map((u) =>
    computeUserDayAttendance(u, selectedDate, today, records, nowDhakaMins)
  );

  const presentRows = dailyRows.filter((r) => r.status !== 'absent');
  const onTimeCount = dailyRows.filter((r) => r.status === 'on-time').length;
  const lateCount = dailyRows.filter((r) => r.status === 'late').length;
  const absentCount = dailyRows.filter((r) => r.status === 'absent').length;
  const avgShiftMinutes =
    presentRows.length > 0
      ? Math.round(
          presentRows.reduce((sum, r) => sum + r.countedDutyMinutes, 0) / presentRows.length
        )
      : 0;

  const rangeDates = enumerateDatesInclusive(rangeStart, rangeEnd);
  const rangeRows = trackedUsers.map((u) => {
    let presentDays = 0;
    let onTimeDays = 0;
    let lateDays = 0;
    let absentDays = 0;
    let totalDutyMinutes = 0;
    let totalLogins = 0;

    for (const d of rangeDates) {
      const res = computeUserDayAttendance(u, d, today, records, nowDhakaMins);
      totalLogins += res.loginCount;
      totalDutyMinutes += res.countedDutyMinutes;
      if (res.status === 'absent') {
        absentDays += 1;
      } else {
        presentDays += 1;
        if (res.status === 'on-time') onTimeDays += 1;
        else lateDays += 1;
      }
    }

    return {
      user: u,
      totalDays: rangeDates.length,
      presentDays,
      onTimeDays,
      lateDays,
      absentDays,
      totalLogins,
      totalDutyMinutes,
    };
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            স্টাফ হাজিরা তালিকা (Attendance)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            প্রতিদিনের প্রথম লগইন ও শেষ লগইন · ডিউটি সময়: সকাল ১০:০০ AM – রাত ৭:০০ PM (৯ ঘন্টা)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'daily'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              দৈনিক হাজিরা
            </button>
            <button
              type="button"
              onClick={() => setViewMode('range')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'range'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              তারিখ রেঞ্জ সামারি
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('login-history')}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            লগইন হিস্ট্রি
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            title="প্রিন্ট করুন"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            প্রিন্ট
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end no-print">
        {viewMode === 'daily' ? (
          <div>
            <label htmlFor="att-date" className="block text-xs font-semibold text-slate-600 mb-1.5">
              তারিখ নির্বাচন:
            </label>
            <input
              id="att-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || today)}
              className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg bg-white"
            />
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="att-start" className="block text-xs font-semibold text-slate-600 mb-1.5">
                শুরুর তারিখ:
              </label>
              <input
                id="att-start"
                type="date"
                value={rangeStart}
                onChange={(e) => setRangeStart(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg bg-white"
              />
            </div>
            <div>
              <label htmlFor="att-end" className="block text-xs font-semibold text-slate-600 mb-1.5">
                শেষের তারিখ:
              </label>
              <input
                id="att-end"
                type="date"
                value={rangeEnd}
                onChange={(e) => setRangeEnd(e.target.value)}
                className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg bg-white"
              />
            </div>
          </>
        )}

        <div>
          <label htmlFor="att-scope" className="block text-xs font-semibold text-slate-600 mb-1.5">
            স্টাফ ফিল্টার:
          </label>
          <select
            id="att-scope"
            value={staffScope}
            onChange={(e) =>
              setStaffScope(
                e.target.value === 'permanent'
                  ? 'permanent'
                  : e.target.value === 'staff'
                    ? 'staff'
                    : 'all'
              )
            }
            className="w-full min-h-[40px] px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white"
          >
            <option value="all">সকল স্টাফ ও অ্যাডমিন</option>
            <option value="permanent">শুধু পার্মানেন্ট ইউজার (Abdullah, Ashik, Huzur)</option>
            <option value="staff">শুধু স্টাফ (Staff)</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedDate(today);
            setRangeStart(`${today.slice(0, 7)}-01`);
            setRangeEnd(today);
            setStaffScope('all');
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg whitespace-nowrap cursor-pointer"
        >
          <Filter className="w-3.5 h-3.5" />
          রিসেট করুন
        </button>
      </div>

      {/* Daily Summary KPIs */}
      {viewMode === 'daily' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">মোট তালিকাভুক্ত স্টাফ</p>
            <p className="text-2xl font-bold text-slate-900 mt-1.5 font-mono tabular-nums">
              {trackedUsers.length} জন
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              পার্মানেন্ট: {trackedUsers.filter((u) => u.isPermanent).length} জন
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">উপস্থিত ({selectedDate})</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1.5 font-mono tabular-nums">
              {presentRows.length} জন
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              সময়মতো: {onTimeCount} · দেরি: {lateCount}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">অনুপস্থিত (লগইন নেই)</p>
            <p className="text-2xl font-bold text-red-600 mt-1.5 font-mono tabular-nums">
              {absentCount} জন
            </p>
            <p className="text-[11px] text-slate-500 mt-1">সকাল ১০:০০ – রাত ৭:০০ শিফট</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">গড় ডিউটি সময় (১০ AM – ৭ PM)</p>
            <p className="text-xl font-bold text-indigo-700 mt-2 font-mono tabular-nums">
              {formatShiftDurationBn(avgShiftMinutes)}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">সর্বোচ্চ শিফট: ৯ ঘন্টা</p>
          </div>
        </div>
      )}

      {/* Attendance Table */}
      {viewMode === 'daily' ? (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                দৈনিক হাজিরা তালিকা — {formatDisplayDateBadge(selectedDate)}
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                সকাল ১০:০০ টার আগে বা মধ্যে প্রথম লগইন হলে সময়মতো এবং সকাল ১০:০০ থেকে রাত ৭:০০ পর্যন্ত সময় গণনা করা হয়
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 tabular-nums shrink-0">
              {selectedDate}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                  <th className="py-3 px-5 font-semibold">স্টাফ ও ধরন</th>
                  <th className="py-3 px-4 font-semibold">উপস্থিতি স্ট্যাটাস</th>
                  <th className="py-3 px-4 font-semibold">প্রথম লগইন (First)</th>
                  <th className="py-3 px-4 font-semibold">শেষ লগইন / আউট (Last)</th>
                  <th className="py-3 px-4 font-semibold text-center">লগইন সংখ্যা</th>
                  <th className="py-3 px-5 font-semibold text-right">
                    ডিউটি সময় (১০ AM – ৭ PM)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dailyRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      এই ফিল্টারে কোনো স্টাফ পাওয়া যায়নি।
                    </td>
                  </tr>
                ) : (
                  dailyRows.map((row) => (
                    <tr key={row.user.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-900">{row.user.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {row.user.isPermanent ? 'Permanent Staff' : 'Staff'}
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono">{row.user.email}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {row.status === 'on-time' ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>সময়মতো (On Time)</span>
                          </span>
                        ) : row.status === 'late' ? (
                          <span className="inline-flex items-center gap-1.5 text-amber-700 font-semibold">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span className="tabular-nums">
                              দেরি (+{row.lateMinutes} মি.)
                            </span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-red-600 font-semibold">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>অনুপস্থিত (Absent)</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                        {row.firstLoginTime ? (
                          <div>
                            <div className="font-semibold text-slate-900">
                              {row.firstLoginTime}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {row.lateMinutes > 0
                                ? `১০:০০ AM এর ${row.lateMinutes} মি. পর`
                                : '১০:০০ AM এর মধ্যে'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-mono tabular-nums whitespace-nowrap">
                        {row.lastLoginTime ? (
                          <div>
                            <div className="font-semibold text-slate-900">
                              {row.lastLoginTime}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {row.lastLogoutTime
                                ? `লগআউট: ${row.lastLogoutTime}`
                                : row.isActiveNow && selectedDate === today
                                  ? 'সক্রিয় সেশন চলছে'
                                  : 'লগআউট রেকর্ড নেই'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums text-slate-700 whitespace-nowrap">
                        {row.loginCount} বার
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono tabular-nums whitespace-nowrap">
                        <div
                          className={`font-bold ${
                            row.countedDutyMinutes > 0 ? 'text-indigo-700' : 'text-slate-400'
                          }`}
                        >
                          {formatShiftDurationBn(row.countedDutyMinutes)}
                        </div>
                        {row.loginCount > 0 && (
                          <div className="text-[11px] text-slate-500">
                            ৯ ঘন্টার মধ্যে{' '}
                            {Math.min(100, Math.round((row.countedDutyMinutes / 540) * 100))}%
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                তারিখ রেঞ্জ হাজিরা সামারি ({rangeStart} থেকে {rangeEnd})
              </h2>
              <p className="text-[11px] text-slate-500 mt-0.5">
                মোট {rangeDates.length} দিনের উপস্থিতি ও সকাল ১০:০০ AM – রাত ৭:০০ PM ডিউটি সময়ের হিসাব
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                  <th className="py-3 px-5 font-semibold">স্টাফ ও ধরন</th>
                  <th className="py-3 px-4 font-semibold text-center">মোট দিন</th>
                  <th className="py-3 px-4 font-semibold text-center">উপস্থিত</th>
                  <th className="py-3 px-4 font-semibold text-center">সময়মতো</th>
                  <th className="py-3 px-4 font-semibold text-center">দেরি</th>
                  <th className="py-3 px-4 font-semibold text-center">অনুপস্থিত</th>
                  <th className="py-3 px-4 font-semibold text-center">মোট লগইন</th>
                  <th className="py-3 px-5 font-semibold text-right">
                    মোট ডিউটি সময় (১০ AM – ৭ PM)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rangeRows.length === 0 || rangeDates.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">
                      সঠিক তারিখ রেঞ্জ নির্বাচন করুন (সর্বোচ্চ ১২০ দিন)।
                    </td>
                  </tr>
                ) : (
                  rangeRows.map((r) => (
                    <tr key={r.user.id} className="hover:bg-slate-50">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-900">{r.user.name}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {r.user.isPermanent ? 'Permanent Staff' : 'Staff'}
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono">{r.user.email}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums text-slate-600">
                        {r.totalDays}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums font-bold text-emerald-700">
                        {r.presentDays} দিন
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums text-emerald-600">
                        {r.onTimeDays}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums text-amber-700">
                        {r.lateDays}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums text-red-600">
                        {r.absentDays}
                      </td>
                      <td className="py-3.5 px-4 text-center font-mono tabular-nums text-slate-700">
                        {r.totalLogins} বার
                      </td>
                      <td className="py-3.5 px-5 text-right font-bold font-mono tabular-nums text-indigo-700 whitespace-nowrap">
                        {formatShiftDurationBn(r.totalDutyMinutes)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

interface LoginHistoryViewProps {
  records: OnlineMelaLoginRecord[];
}

export function LoginHistoryView({ records }: LoginHistoryViewProps) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 12;

  const filtered = records.filter((r) => {
    if (fromDate && r.loginDate < fromDate) return false;
    if (toDate && r.loginDate > toDate) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            শুরুর তারিখ (From Date):
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => {
              setFromDate(e.target.value);
              setPage(1);
            }}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">
            শেষের তারিখ (To Date):
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => {
              setToDate(e.target.value);
              setPage(1);
            }}
            className="w-full min-h-[40px] px-3 py-2 text-xs font-mono border border-slate-200 rounded-lg"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setFromDate('');
            setToDate('');
            setPage(1);
          }}
          className="inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
        >
          <Filter className="w-3.5 h-3.5" />
          রিসেট করুন
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <History className="w-4 h-4 text-blue-600" />
          <h2 className="text-sm font-bold text-slate-900">সকল লগইন রেকর্ডসমূহ</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600 border-b border-slate-100">
                <th className="py-3 px-5 font-semibold">ইউজার নাম</th>
                <th className="py-3 px-4 font-semibold">আইপি অ্যাড্রেস</th>
                <th className="py-3 px-4 font-semibold">ডিভাইস / ব্রাউজার</th>
                <th className="py-3 px-4 font-semibold">লগইন সময়</th>
                <th className="py-3 px-4 font-semibold">লগআউট সময়</th>
                <th className="py-3 px-5 font-semibold">সেশন স্থায়িত্ব</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    কোনো লগইন হিস্ট্রি পাওয়া যায়নি।
                  </td>
                </tr>
              ) : (
                paginated.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-5 font-bold text-slate-800 whitespace-nowrap">
                      {rec.userName}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-pink-600 whitespace-nowrap">
                      {rec.ipAddress}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-md">{rec.userAgent}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-600 whitespace-nowrap">
                      {rec.loginAt}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {rec.logoutAt === null ? (
                        <span className="inline-block px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-700 font-semibold text-[11px]">
                          সক্রিয়
                        </span>
                      ) : (
                        <span className="font-mono text-slate-600">{rec.logoutAt}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 font-mono text-slate-600 whitespace-nowrap">
                      {rec.durationText}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-center gap-1.5 flex-wrap">
            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`min-w-[30px] h-7 px-2 rounded text-xs font-mono cursor-pointer ${
                  p === safePage
                    ? 'bg-blue-600 text-white font-bold'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface BackupViewProps {
  isOwner: boolean;
  onDownloadBackup: () => Promise<void>;
  onRestoreBackup: (payload: unknown) => Promise<void>;
}

export function BackupView({
  isOwner,
  onDownloadBackup,
  onRestoreBackup,
}: BackupViewProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleFileImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setImportError(null);
    try {
      const text = await file.text();
      let parsed: unknown;
      try {
        parsed = JSON.parse(text) as unknown;
      } catch {
        setImportError('সঠিক JSON ব্যাকআপ ফাইল নির্বাচন করুন। ফাইলটি পড়া যায়নি।');
        return;
      }
      await onRestoreBackup(parsed);
    } catch (error) {
      setImportError(
        error instanceof Error ? error.message : 'ব্যাকআপ ফাইল থেকে রিস্টোর করা যায়নি।'
      );
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4">
        <h1 className="text-xl font-bold text-slate-900">ডাটা ব্যাকআপ ও রিস্টোর</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          আপনার Online Mela দোকানের সম্পূর্ণ হিসাব JSON ফাইল হিসেবে সংরক্ষণ বা রিস্টোর করুন
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Download className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">সম্পূর্ণ ডাটা ডাউনলোড</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              সকল ইনকাম, খরচ, প্রোডাক্ট, বিক্রি, ক্যাটাগরি ও স্টাফ উত্তোলনের রেকর্ড একটি
              JSON ফাইলে ব্যাকআপ নিন।
            </p>
          </div>
          <button
            type="button"
            onClick={() => void onDownloadBackup()}
            className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
          >
            <Download className="w-4 h-4" />
            ব্যাকআপ ডাউনলোড করুন (.json)
          </button>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Upload className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">ব্যাকআপ থেকে রিস্টোর</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              আগে ডাউনলোড করা Online Mela ব্যাকআপ JSON ফাইল আপলোড করে পূর্বের ডাটা ফিরিয়ে আনুন
              (শুধুমাত্র ওনারশিপ অ্যাকাউন্ট)।
            </p>
          </div>
          {isOwner ? (
            <div className="space-y-3">
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                disabled={busy}
                onChange={handleFileImport}
                className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-600 file:text-white hover:file:bg-emerald-700 cursor-pointer"
              />
              {importError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5">
                  {importError}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-3">
              শুধুমাত্র ওনারশিপ অ্যাকাউন্ট ব্যাকআপ রিস্টোর করতে পারবে।
            </p>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6 space-y-4 md:col-span-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-slate-900">
                ওয়েবসাইট PHP ফাইল ডাউনলোড (.php)
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Blame Riad ওয়েবসাইটের সিঙ্গেল-ফাইল PHP সংস্করণ (About Blame, Signature Verse এবং
                Booking Form সহ) সরাসরি ডাউনলোড করে যেকোনো PHP হোস্টিংয়ে আপলোড করুন।
              </p>
            </div>
            <a
              href="/api/download-php"
              download="blameriad-website.php"
              className="inline-flex items-center justify-center gap-2 min-h-[40px] px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              PHP ফাইল ডাউনলোড করুন (.php)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

interface DataResetViewProps {
  isOwner: boolean;
  onResetDatabase: (payload: { password: string; resetProducts: boolean }) => Promise<void>;
}

export function DataResetView({ isOwner, onResetDatabase }: DataResetViewProps) {
  const [password, setPassword] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  const handleReset = async (e: FormEvent) => {
    e.preventDefault();
    if (!isOwner || !confirmed || !password || busy) return;
    setResetError(null);
    setBusy(true);
    try {
      await onResetDatabase({ password, resetProducts: false });
      setPassword('');
      setConfirmed(false);
    } catch (error) {
      setResetError(
        error instanceof Error ? error.message : 'ডাটাবেস রিসেট করা যায়নি। আবার চেষ্টা করুন।'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm px-6 py-4">
        <h1 className="text-xl font-bold text-slate-900">ডাটা রিসেট</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          নতুনভাবে হিসাব শুরু করতে সকল লেনদেনের ডাটা মুছে ফেলুন (ওনারশিপ অনুমোদন আবশ্যক)
        </p>
      </div>

      {!isOwner ? (
        <div className="bg-white rounded-xl border border-red-200 p-8 text-center space-y-2">
          <ShieldAlert className="w-8 h-8 text-red-600 mx-auto" />
          <h2 className="text-base font-bold text-slate-900">ওনারশিপ পারমিশন প্রয়োজন</h2>
          <p className="text-xs text-slate-500">
            শুধুমাত্র ওনারশিপ অ্যাকাউন্ট (onlinemela) ডাটা রিসেট করতে পারবে।
          </p>
        </div>
      ) : (
        <form
          onSubmit={handleReset}
          className="bg-white rounded-xl border border-red-200 shadow-sm p-6 max-w-xl space-y-5"
        >
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">সতর্কতা: এই কাজটি ফিরিয়ে আনা যাবে না!</p>
              <p>
                রিসেট করলে সকল ইনকাম, খরচ, প্রোডাক্ট বিক্রি ও স্টাফ উত্তোলনের রেকর্ড মুছে যাবে।
                রিসেট করার আগে ডাটা ব্যাকআপ নিয়ে রাখুন।
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              সকল যোগ করা প্রোডাক্ট ও স্টাফ অ্যাকাউন্ট স্থায়ীভাবে সংরক্ষিত থাকে — রিসেট করলেও এগুলো মুছে যাবে না।
            </span>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-semibold text-red-700 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="w-4 h-4 rounded border-red-300 text-red-600"
            />
            <span>আমি নিশ্চিত এবং সকল লেনদেন রিসেট করতে চাই</span>
          </label>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              ওনারশিপ পাসওয়ার্ড লিখুন:
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full min-h-[40px] px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>

          {resetError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{resetError}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy || !confirmed}
            className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 rounded-lg cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {busy ? 'রিসেট হচ্ছে...' : 'ডাটাবেস রিসেট করুন'}
          </button>
        </form>
      )}
    </div>
  );
}
