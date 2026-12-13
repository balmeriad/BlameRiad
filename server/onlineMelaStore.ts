import crypto from 'crypto';
import { EventEmitter } from 'events';
import fs from 'fs';
import path from 'path';

export interface OnlineMelaChangeEvent {
  revision: number;
  updatedAt: string;
  actorRole?: OnlineMelaRole;
  action?: string;
}

export type OnlineMelaRole = 'ownership' | 'admin' | 'staff';
export type OnlineMelaPayType = 'commission' | 'salary';
export type OnlineMelaSalaryStatus = 'pending' | 'paid';

export interface OnlineMelaUser {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: OnlineMelaRole;
  payType: OnlineMelaPayType;
  commissionRate: number;
  monthlySalary: number;
  avatarUrl: string;
  isPermanent?: boolean;
  createdAt: string;
}

export interface OnlineMelaSalaryRecord {
  id: string;
  staffId: number;
  staffName: string;
  month: string; // YYYY-MM
  amount: number;
  status: OnlineMelaSalaryStatus;
  paidDate: string | null; // YYYY-MM-DD
  paidTime: string | null; // e.g. 01:25 PM
  paidById: number | null;
  paidByName: string;
  note: string;
  createdAt: string;
  updatedAt: string;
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
  date: string; // YYYY-MM-DD
  entryTime: string; // e.g. 12:34 PM
  note: string;
  createdAt: string;
}

export interface OnlineMelaExpense {
  id: string;
  title: string;
  amount: number;
  date: string; // YYYY-MM-DD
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
  date: string; // YYYY-MM-DD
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

export interface OnlineMelaDatabase {
  ownerPasswordHash: string | null;
  nextIds: {
    user: number;
    category: number;
    product: number;
  };
  users: OnlineMelaUser[];
  categories: OnlineMelaCategory[];
  incomes: OnlineMelaIncome[];
  expenses: OnlineMelaExpense[];
  products: OnlineMelaProduct[];
  productSales: OnlineMelaProductSale[];
  withdrawals: OnlineMelaWithdrawal[];
  salaryRecords: OnlineMelaSalaryRecord[];
  loginHistory: OnlineMelaLoginRecord[];
}

export interface VerifiedSession {
  sessionId: string;
  uid: number;
  username: string;
  role: OnlineMelaRole;
  exp: number;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.resolve(DATA_DIR, 'onlinemela.json');
const SESSION_KEY_PATH = path.resolve(DATA_DIR, '.session-key');

function loadOrCreateSessionSecret(): string {
  const fromEnv = (process.env.ONLINEMELA_SESSION_SECRET || '').trim();
  if (fromEnv) return fromEnv;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(SESSION_KEY_PATH)) {
      const existing = fs.readFileSync(SESSION_KEY_PATH, 'utf8').trim();
      if (existing.length >= 32) return existing;
    }
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SESSION_KEY_PATH, generated, { encoding: 'utf8', mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(32).toString('hex');
  }
}

const SESSION_SECRET = loadOrCreateSessionSecret();

const DEFAULT_CATEGORIES = [
  'Photocopy',
  'Photo Print',
  'Color Print',
  'A to Z Mix',
  'Graphic Design',
  'ID Card Print',
  'e-Return',
  'Online Print',
  'Page Scanning',
  'Court File',
  'Kham',
  'Lab Photoprint',
  'Mix Work',
];

const PERMANENT_STAFF_SEEDS: Array<{
  name: string;
  email: string;
}> = [
  { name: 'Abdullah', email: 'abdullah' },
  { name: 'Ashik', email: 'ashik' },
  { name: 'Huzur', email: 'huzur' },
];

const SHOP_TIME_ZONE = 'Asia/Dhaka';

let writeQueue: Promise<void> = Promise.resolve();

export function getConfiguredOwnerId(): string {
  return (process.env.ONLINEMELA_OWNER_ID || 'onlinemela').trim().toLowerCase() || 'onlinemela';
}

export function getEnvOwnerPassword(): string {
  return (process.env.ONLINEMELA_OWNER_PASSWORD || '').trim();
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

export function verifyScryptPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(hashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function verifyPlaintextConstantTime(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

export function formatDisplayTime(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-US', {
    timeZone: SHOP_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatSaleDateTime(dateStr: string, now: Date = new Date()): string {
  const parsed = new Date(`${dateStr}T12:00:00+06:00`);
  const d = Number.isNaN(parsed.getTime()) ? now : parsed;
  const day = new Intl.DateTimeFormat('en-US', {
    timeZone: SHOP_TIME_ZONE,
    day: '2-digit',
  }).format(d);
  const month = new Intl.DateTimeFormat('en-US', {
    timeZone: SHOP_TIME_ZONE,
    month: 'short',
  }).format(d);
  const year = new Intl.DateTimeFormat('en-US', {
    timeZone: SHOP_TIME_ZONE,
    year: 'numeric',
  }).format(d);
  const time = formatDisplayTime(now);
  return `${day} ${month}, ${year} ${time}`;
}

export function formatDateTimeStamp(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SHOP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }
  const hh = map.hour === '24' ? '00' : map.hour || '00';
  return `${map.year}-${map.month}-${map.day} ${hh}:${map.minute || '00'}:${map.second || '00'}`;
}

export function formatLocalDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SHOP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function formatLocalMonth(date: Date = new Date()): string {
  return formatLocalDate(date).slice(0, 7);
}

export function formatBengaliDuration(startIso: string, end: Date = new Date()): string {
  const normalized =
    /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?$/.test(startIso.trim())
      ? `${startIso.trim().replace(' ', 'T')}+06:00`
      : startIso;
  const startMs = Date.parse(normalized);
  if (Number.isNaN(startMs)) return '0 ঘন্টা 0 মিনিট';
  const totalMinutes = Math.max(0, Math.floor((end.getTime() - startMs) / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours} ঘন্টা ${mins} মিনিট`;
}

function ensurePermanentStaffUsers(users: OnlineMelaUser[], now: string): OnlineMelaUser[] {
  let maxId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 1);
  const nextUsers = users.map((u) => ({
    ...u,
    isPermanent: Boolean(u.isPermanent),
  }));

  for (const seed of PERMANENT_STAFF_SEEDS) {
    const seedKey = seed.email.toLowerCase();
    const existing = nextUsers.find(
      (u) =>
        u.role !== 'ownership' &&
        (u.email.trim().toLowerCase() === seedKey || u.name.trim().toLowerCase() === seedKey)
    );
    if (existing) {
      existing.isPermanent = true;
    } else {
      maxId += 1;
      nextUsers.push({
        id: maxId,
        name: seed.name,
        email: seed.email,
        passwordHash: '',
        role: 'staff',
        payType: 'commission',
        commissionRate: 0,
        monthlySalary: 0,
        avatarUrl: '',
        isPermanent: true,
        createdAt: now,
      });
    }
  }

  return nextUsers;
}

function createInitialDb(): OnlineMelaDatabase {
  const now = formatDateTimeStamp();
  const ownerId = getConfiguredOwnerId();
  const initialUsers = ensurePermanentStaffUsers(
    [
      {
        id: 1,
        name: ownerId,
        email: ownerId,
        passwordHash: '',
        role: 'ownership',
        payType: 'commission',
        commissionRate: 0,
        monthlySalary: 0,
        avatarUrl: '',
        isPermanent: true,
        createdAt: now,
      },
    ],
    now
  );
  const maxUserId = initialUsers.reduce((max, u) => Math.max(max, u.id), 1);
  return {
    ownerPasswordHash: null,
    nextIds: {
      user: maxUserId + 1,
      category: DEFAULT_CATEGORIES.length + 1,
      product: 1,
    },
    users: initialUsers,
    categories: DEFAULT_CATEGORIES.map((name, idx) => ({
      id: idx + 1,
      name,
      createdAt: now,
    })),
    incomes: [],
    expenses: [],
    products: [],
    productSales: [],
    withdrawals: [],
    salaryRecords: [],
    loginHistory: [],
  };
}

export function readOnlineMelaDb(): OnlineMelaDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<OnlineMelaDatabase>;
    const fallback = createInitialDb();
    const rawUsers =
      Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : fallback.users;
    const normalizedUsers: OnlineMelaUser[] = rawUsers.map((u) => ({
      ...u,
      payType: u.payType === 'salary' ? 'salary' : 'commission',
      commissionRate: Number(u.commissionRate) || 0,
      monthlySalary: Number(u.monthlySalary) || 0,
      isPermanent: Boolean(u.isPermanent),
    }));
    const users = ensurePermanentStaffUsers(normalizedUsers, formatDateTimeStamp());
    const categories = Array.isArray(parsed.categories)
      ? parsed.categories
      : fallback.categories;
    const products = Array.isArray(parsed.products) ? parsed.products : [];
    const maxUserId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 1);
    const maxCatId = categories.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0);
    const maxProdId = products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0);

    const db: OnlineMelaDatabase = {
      ownerPasswordHash: typeof parsed.ownerPasswordHash === 'string' ? parsed.ownerPasswordHash : null,
      nextIds: {
        user: Math.max(Number(parsed.nextIds?.user) || fallback.nextIds.user, maxUserId + 1),
        category: Math.max(
          Number(parsed.nextIds?.category) || fallback.nextIds.category,
          maxCatId + 1
        ),
        product: Math.max(Number(parsed.nextIds?.product) || 1, maxProdId + 1),
      },
      users,
      categories,
      incomes: Array.isArray(parsed.incomes) ? parsed.incomes : [],
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
      products,
      productSales: Array.isArray(parsed.productSales) ? parsed.productSales : [],
      withdrawals: Array.isArray(parsed.withdrawals) ? parsed.withdrawals : [],
      salaryRecords: Array.isArray(parsed.salaryRecords) ? parsed.salaryRecords : [],
      loginHistory: Array.isArray(parsed.loginHistory) ? parsed.loginHistory : [],
    };
    return db;
  } catch {
    const fallback = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

let currentRevision = 1;
const changeEmitter = new EventEmitter();
changeEmitter.setMaxListeners(500);

export function getOnlineMelaRevision(): number {
  return currentRevision;
}

export function subscribeOnlineMelaChanges(
  listener: (event: OnlineMelaChangeEvent) => void
): () => void {
  changeEmitter.on('change', listener);
  return () => {
    changeEmitter.off('change', listener);
  };
}

export async function mutateOnlineMelaDb<T>(
  mutator: (db: OnlineMelaDatabase) => T | Promise<T>,
  meta?: { actorRole?: OnlineMelaRole; action?: string }
): Promise<T> {
  const task = writeQueue.then(async () => {
    const db = readOnlineMelaDb();
    const beforeJson = JSON.stringify(db);
    const result = await mutator(db);
    const afterJson = JSON.stringify(db);
    if (beforeJson !== afterJson) {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tmpPath = path.resolve(DATA_DIR, `onlinemela.${process.pid}.${Date.now()}.tmp`);
      fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf8');
      fs.renameSync(tmpPath, DB_PATH);
      currentRevision += 1;
      changeEmitter.emit('change', {
        revision: currentRevision,
        updatedAt: new Date().toISOString(),
        actorRole: meta?.actorRole,
        action: meta?.action,
      } satisfies OnlineMelaChangeEvent);
    }
    return result;
  });
  writeQueue = task.then(
    () => undefined,
    () => undefined
  );
  return task;
}

export function needsOwnerSetup(db: OnlineMelaDatabase): boolean {
  if (getEnvOwnerPassword()) return false;
  return !db.ownerPasswordHash;
}

export function signSessionToken(payload: Omit<VerifiedSession, 'exp'>): string {
  const fullPayload: VerifiedSession = {
    ...payload,
    exp: Date.now() + 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string,
  db: OnlineMelaDatabase
): { session: VerifiedSession; user: OnlineMelaUser } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  let parsed: VerifiedSession;
  try {
    parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as VerifiedSession;
  } catch {
    return null;
  }

  if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
    return null;
  }

  const activeLogin = db.loginHistory.find(
    (rec) => rec.sessionId === parsed.sessionId && rec.logoutAt === null
  );
  if (!activeLogin) return null;

  const user = db.users.find((u) => u.id === parsed.uid);
  if (!user) return null;

  return { session: parsed, user };
}

export function sanitizePublicUser(user: OnlineMelaUser, includeEmail: boolean) {
  return {
    id: user.id,
    name: user.name,
    email: includeEmail ? user.email : '',
    role: user.role,
    payType: user.payType === 'salary' ? ('salary' as const) : ('commission' as const),
    commissionRate: user.commissionRate,
    monthlySalary: includeEmail ? user.monthlySalary : 0,
    avatarUrl: user.avatarUrl,
    isPermanent: Boolean(user.isPermanent),
    hasPassword: includeEmail ? Boolean(user.passwordHash) : undefined,
    createdAt: user.createdAt,
  };
}
