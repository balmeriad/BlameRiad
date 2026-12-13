export type OnlineMelaRole = 'ownership' | 'admin' | 'staff';
export type OnlineMelaPayType = 'commission' | 'salary';
export type OnlineMelaSalaryStatus = 'pending' | 'paid';

export type OnlineMelaTab =
  | 'dashboard'
  | 'add-income'
  | 'add-expense'
  | 'cash-register'
  | 'products'
  | 'income-sheet'
  | 'commission-report'
  | 'staff-ledger'
  | 'staff-salary'
  | 'manage-incomes'
  | 'monthly-profit'
  | 'categories'
  | 'users'
  | 'attendance'
  | 'login-history'
  | 'backup'
  | 'reset';

export interface OnlineMelaUser {
  id: number;
  name: string;
  email: string;
  role: OnlineMelaRole;
  payType: OnlineMelaPayType;
  commissionRate: number;
  monthlySalary: number;
  avatarUrl: string;
  isPermanent?: boolean;
  hasPassword?: boolean;
  createdAt: string;
}

export interface OnlineMelaCategory {
  id: number;
  name: string;
  createdAt: string;
}

export interface OnlineMelaIncome {
  id: string;
  categoryId: number;
  categoryName: string;
  staffId: number;
  staffName: string;
  amount: number;
  commissionAmount: number;
  date: string;
  entryTime: string;
  note: string;
  createdAt: string;
}

export interface OnlineMelaExpense {
  id: string;
  title: string;
  amount: number;
  date: string;
  note: string;
  addedById: number;
  addedByName: string;
  createdAt: string;
}

export interface OnlineMelaProduct {
  id: number;
  name: string;
  price: number;
  stockQuantity: number;
  createdAt: string;
}

export interface OnlineMelaProductSale {
  id: string;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  staffId: number;
  staffName: string;
  date: string;
  displayDateTime: string;
  createdAt: string;
}

export interface OnlineMelaWithdrawal {
  id: string;
  staffId: number;
  staffName: string;
  amount: number;
  date: string;
  entryTime: string;
  note: string;
  createdAt: string;
}

export interface OnlineMelaSalaryRecord {
  id: string;
  staffId: number;
  staffName: string;
  month: string;
  amount: number;
  status: OnlineMelaSalaryStatus;
  paidDate: string | null;
  paidTime: string | null;
  paidById: number | null;
  paidByName: string;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface OnlineMelaLoginRecord {
  id: string;
  sessionId: string;
  userId: number;
  userName: string;
  ipAddress: string;
  userAgent: string;
  loginAt: string;
  loginDate: string;
  logoutAt: string | null;
  durationText: string;
}

export interface OnlineMelaBootstrapPayload {
  revision?: number;
  user: OnlineMelaUser;
  categories: OnlineMelaCategory[];
  users: OnlineMelaUser[];
  incomes: OnlineMelaIncome[];
  expenses: OnlineMelaExpense[];
  products: OnlineMelaProduct[];
  productSales: OnlineMelaProductSale[];
  withdrawals: OnlineMelaWithdrawal[];
  salaryRecords: OnlineMelaSalaryRecord[];
  loginHistory: OnlineMelaLoginRecord[];
}
