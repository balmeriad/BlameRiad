import crypto from 'crypto';
import { Router, type NextFunction, type Request, type Response } from 'express';
import {
  formatBengaliDuration,
  formatDateTimeStamp,
  formatDisplayTime,
  formatLocalDate,
  formatLocalMonth,
  formatSaleDateTime,
  getConfiguredOwnerId,
  getEnvOwnerPassword,
  getOnlineMelaRevision,
  hashPassword,
  mutateOnlineMelaDb,
  needsOwnerSetup,
  readOnlineMelaDb,
  sanitizePublicUser,
  signSessionToken,
  subscribeOnlineMelaChanges,
  verifyPlaintextConstantTime,
  verifyScryptPassword,
  verifySessionToken,
  type OnlineMelaDatabase,
  type OnlineMelaRole,
  type OnlineMelaUser,
  type VerifiedSession,
} from './onlineMelaStore.ts';

interface AuthenticatedRequest extends Request {
  onlineMela?: {
    session: VerifiedSession;
    user: OnlineMelaUser;
  };
}

function getClientIp(req: Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim().slice(0, 64);
  }
  if (Array.isArray(xff) && xff.length > 0) {
    return String(xff[0]).trim().slice(0, 64);
  }
  return String(req.socket?.remoteAddress || req.ip || '127.0.0.1')
    .replace(/^::ffff:/, '')
    .slice(0, 64);
}

function getUserAgent(req: Request): string {
  const ua = req.headers['user-agent'];
  return typeof ua === 'string' && ua.trim()
    ? ua.trim().slice(0, 260)
    : 'Unknown Browser';
}

function clampStr(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  const trimmed = val.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function clampDate(val: unknown): string {
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
    return val.trim();
  }
  return formatLocalDate();
}

function clampMonth(val: unknown): string {
  if (typeof val === 'string' && /^\d{4}-\d{2}$/.test(val.trim())) {
    return val.trim();
  }
  return formatLocalMonth();
}

function clampMoney(val: unknown, max = 100000000): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.round(Math.min(n, max) * 100) / 100;
}

function clampInt(val: unknown, min = 0, max = 1000000): number {
  const n = Math.floor(Number(val));
  if (!Number.isFinite(n) || n < min) return min;
  return Math.min(n, max);
}

function parseStrictFiniteNumber(val: unknown): number | null {
  if (val === undefined || val === null || val === '') return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function sanitizeAvatarDataUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed) &&
    trimmed.length <= 160000
  ) {
    return trimmed;
  }
  return '';
}

function isAdminOrOwner(role: OnlineMelaRole): boolean {
  return role === 'ownership' || role === 'admin';
}

function verifyOwnerCredentials(password: string, db: OnlineMelaDatabase): boolean {
  const envPw = getEnvOwnerPassword();
  if (envPw) {
    return verifyPlaintextConstantTime(password, envPw);
  }
  if (!db.ownerPasswordHash) return false;
  return verifyScryptPassword(password, db.ownerPasswordHash);
}

function buildBootstrapPayload(db: OnlineMelaDatabase, requester: OnlineMelaUser) {
  const adminAccess = isAdminOrOwner(requester.role);
  return {
    revision: getOnlineMelaRevision(),
    user: sanitizePublicUser(requester, true),
    categories: db.categories,
    users: db.users.map((u) =>
      sanitizePublicUser(u, adminAccess || u.id === requester.id)
    ),
    incomes: adminAccess
      ? db.incomes
      : db.incomes.filter((i) => i.staffId === requester.id),
    expenses: db.expenses,
    products: db.products,
    productSales: db.productSales,
    withdrawals: adminAccess
      ? db.withdrawals
      : db.withdrawals.filter((w) => w.staffId === requester.id),
    salaryRecords: adminAccess ? db.salaryRecords : [],
    loginHistory: adminAccess ? db.loginHistory : [],
  };
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'লগইন সেশন পাওয়া যায়নি। অনুগ্রহ করে পুনরায় লগইন করুন।' });
    return;
  }
  const db = readOnlineMelaDb();
  const verified = verifySessionToken(match[1].trim(), db);
  if (!verified) {
    res.status(401).json({ error: 'সেশন মেয়াদোত্তীর্ণ হয়েছে। অনুগ্রহ করে আবার লগইন করুন।' });
    return;
  }
  req.onlineMela = verified;
  next();
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.onlineMela || !isAdminOrOwner(req.onlineMela.user.role)) {
    res.status(403).json({ error: 'এই কাজের জন্য অ্যাডমিন বা ওনারশিপ পারমিশন প্রয়োজন।' });
    return;
  }
  next();
}

function requireOwnership(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.onlineMela || req.onlineMela.user.role !== 'ownership') {
    res.status(403).json({ error: 'শুধুমাত্র ওনারশিপ অ্যাকাউন্ট (onlinemela) এই কাজটি করতে পারবে।' });
    return;
  }
  next();
}

export function createOnlineMelaRouter(): Router {
  const router = Router();

  // 0. Service Info
  router.get('/', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'onlinemela' });
  });

  // 1. Auth Status
  router.get('/auth/status', (_req: Request, res: Response) => {
    const db = readOnlineMelaDb();
    res.json({
      needsOwnerSetup: needsOwnerSetup(db),
      ownerUsername: getConfiguredOwnerId(),
    });
  });

  // 2. First-Run Ownership Setup (locks permanently after claim or when env password is set)
  router.post('/auth/claim-owner', async (req: Request, res: Response) => {
    const ownerId = getConfiguredOwnerId();
    const rawUsername = clampStr(req.body?.username, 80, '').toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (rawUsername !== ownerId) {
      res.status(400).json({ error: `ওনারশিপ আইডি অবশ্যই "${ownerId}" হতে হবে।` });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
      return;
    }

    const ipAddress = getClientIp(req);
    const userAgent = getUserAgent(req);

    try {
      const result = await mutateOnlineMelaDb((db) => {
        if (!needsOwnerSetup(db)) {
          return { error: 'ওনারশিপ পাসওয়ার্ড ইতিমধ্যে সেট করা হয়েছে।', status: 403 as const };
        }
        db.ownerPasswordHash = hashPassword(password);
        let ownerUser = db.users.find((u) => u.role === 'ownership');
        const nowStamp = formatDateTimeStamp();
        if (!ownerUser) {
          ownerUser = {
            id: 1,
            name: ownerId,
            email: ownerId,
            passwordHash: '',
            role: 'ownership',
            payType: 'commission',
            commissionRate: 0,
            monthlySalary: 0,
            avatarUrl: '',
            createdAt: nowStamp,
          };
          db.users.unshift(ownerUser);
        } else {
          ownerUser.name = ownerId;
          ownerUser.email = ownerId;
        }

        const sessionId = crypto.randomUUID();
        const now = new Date();
        db.loginHistory.unshift({
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sessionId,
          userId: ownerUser.id,
          userName: ownerUser.name,
          ipAddress,
          userAgent,
          loginAt: formatDateTimeStamp(now),
          loginDate: formatLocalDate(now),
          logoutAt: null,
          durationText: '-',
        });
        db.loginHistory = db.loginHistory.slice(0, 3000);

        const token = signSessionToken({
          sessionId,
          uid: ownerUser.id,
          username: ownerUser.name,
          role: 'ownership',
        });

        return {
          status: 200 as const,
          token,
          user: sanitizePublicUser(ownerUser, true),
        };
      });

      if ('error' in result) {
        res.status(result.status).json({ error: result.error });
        return;
      }
      res.json({ token: result.token, user: result.user });
    } catch {
      res.status(500).json({ error: 'ওনারশিপ অ্যাকাউন্ট সেটআপ করা যায়নি।' });
    }
  });

  // 3. Login (Ownership or Staff/Admin)
  router.post('/auth/login', async (req: Request, res: Response) => {
    const usernameInput = clampStr(req.body?.username, 120, '').toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!usernameInput || !password) {
      res.status(400).json({ error: 'ইউজারনেম এবং পাসওয়ার্ড উভয়ই লিখুন।' });
      return;
    }

    const dbRead = readOnlineMelaDb();
    if (needsOwnerSetup(dbRead)) {
      res.status(409).json({
        error: 'প্রথমবার ওনারশিপ পাসওয়ার্ড সেটআপ সম্পন্ন করুন।',
        needsOwnerSetup: true,
      });
      return;
    }

    const ownerId = getConfiguredOwnerId();
    const ipAddress = getClientIp(req);
    const userAgent = getUserAgent(req);

    try {
      const result = await mutateOnlineMelaDb((db) => {
        let matchedUser: OnlineMelaUser | undefined;

        if (usernameInput === ownerId) {
          if (!verifyOwnerCredentials(password, db)) {
            return { error: 'ভুল ওনারশিপ আইডি বা পাসওয়ার্ড।', status: 401 as const };
          }
          matchedUser = db.users.find((u) => u.role === 'ownership');
          if (!matchedUser) {
            matchedUser = {
              id: 1,
              name: ownerId,
              email: ownerId,
              passwordHash: '',
              role: 'ownership',
              payType: 'commission',
              commissionRate: 0,
              monthlySalary: 0,
              avatarUrl: '',
              createdAt: formatDateTimeStamp(),
            };
            db.users.unshift(matchedUser);
          }
        } else {
          const candidate = db.users.find(
            (u) =>
              u.role !== 'ownership' &&
              (u.email.toLowerCase() === usernameInput || u.name.toLowerCase() === usernameInput)
          );
          if (!candidate) {
            return { error: 'ভুল ইউজারনেম বা পাসওয়ার্ড।', status: 401 as const };
          }
          if (!candidate.passwordHash) {
            return {
              error: 'এই ইউজারের পাসওয়ার্ড এখনো সেট করা হয়নি। অ্যাডমিন প্যানেলের ইউজার ম্যানেজমেন্ট থেকে পাসওয়ার্ড সেট করুন।',
              status: 401 as const,
            };
          }
          if (!verifyScryptPassword(password, candidate.passwordHash)) {
            return { error: 'ভুল ইউজারনেম বা পাসওয়ার্ড।', status: 401 as const };
          }
          matchedUser = candidate;
        }

        const sessionId = crypto.randomUUID();
        const now = new Date();
        db.loginHistory.unshift({
          id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sessionId,
          userId: matchedUser.id,
          userName: matchedUser.name,
          ipAddress,
          userAgent,
          loginAt: formatDateTimeStamp(now),
          loginDate: formatLocalDate(now),
          logoutAt: null,
          durationText: '-',
        });
        db.loginHistory = db.loginHistory.slice(0, 3000);

        const token = signSessionToken({
          sessionId,
          uid: matchedUser.id,
          username: matchedUser.name,
          role: matchedUser.role,
        });

        return {
          status: 200 as const,
          token,
          user: sanitizePublicUser(matchedUser, true),
        };
      });

      if ('error' in result) {
        res.status(result.status).json({ error: result.error });
        return;
      }

      res.json({ token: result.token, user: result.user });
    } catch {
      res.status(500).json({ error: 'লগইন সম্পন্ন করতে সমস্যা হয়েছে।' });
    }
  });

  // 4. Logout
  router.post('/auth/logout', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const sid = req.onlineMela!.session.sessionId;
    await mutateOnlineMelaDb((db) => {
      const rec = db.loginHistory.find((r) => r.sessionId === sid);
      if (rec && rec.logoutAt === null) {
        const now = new Date();
        rec.logoutAt = formatDateTimeStamp(now);
        rec.durationText = formatBengaliDuration(rec.loginAt.replace(' ', 'T'), now);
      }
    });
    res.json({ ok: true });
  });

  // 5. Bootstrap Workspace Data
  router.get('/bootstrap', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const db = readOnlineMelaDb();
    res.json(buildBootstrapPayload(db, req.onlineMela!.user));
  });

  // 5b. Real-Time SSE Change Stream (automatic instant sync when Ownership/Admin/Staff edits anything)
  router.get('/events', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    let closed = false;
    res.write(
      `data: ${JSON.stringify({ type: 'connected', revision: getOnlineMelaRevision() })}\n\n`
    );

    const unsubscribe = subscribeOnlineMelaChanges((event) => {
      if (closed) return;
      try {
        res.write(`data: ${JSON.stringify({ type: 'changed', ...event })}\n\n`);
      } catch {
        cleanup();
      }
    });

    const keepaliveTimer = setInterval(() => {
      if (closed) return;
      try {
        res.write(': ping\n\n');
      } catch {
        cleanup();
      }
    }, 20000);

    const cleanup = () => {
      if (closed) return;
      closed = true;
      clearInterval(keepaliveTimer);
      unsubscribe();
      if (!res.writableEnded) {
        try {
          res.end();
        } catch {
          // Ignore close cleanup error
        }
      }
    };

    req.on('close', cleanup);
    res.on('close', cleanup);
  });

  // 6. Categories CRUD (Admin/Ownership + GET)
  router.get('/categories', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
    const db = readOnlineMelaDb();
    res.json({ categories: db.categories });
  });

  router.post('/categories', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const name = clampStr(req.body?.name, 80, '');
    if (!name) {
      res.status(400).json({ error: 'ক্যাটাগরির নাম লিখুন।' });
      return;
    }
    const created = await mutateOnlineMelaDb((db) => {
      const cat = {
        id: db.nextIds.category++,
        name,
        createdAt: formatDateTimeStamp(),
      };
      db.categories.unshift(cat);
      return cat;
    });
    res.status(201).json({ category: created });
  });

  const handleUpdateCategory = async (req: AuthenticatedRequest, res: Response) => {
    const catId = Number(req.params.id);
    const name = clampStr(req.body?.name, 80, '');
    if (!catId || !name) {
      res.status(400).json({ error: 'সঠিক ক্যাটাগরি নাম দিন।' });
      return;
    }
    const updated = await mutateOnlineMelaDb((db) => {
      const cat = db.categories.find((c) => c.id === catId);
      if (!cat) return null;
      cat.name = name;
      for (const inc of db.incomes) {
        if (inc.categoryId === catId) {
          inc.categoryName = name;
        }
      }
      return cat;
    });
    if (!updated) {
      res.status(404).json({ error: 'ক্যাটাগরি পাওয়া যায়নি।' });
      return;
    }
    res.json({ category: updated });
  };
  router.patch('/categories/:id', requireAuth, requireAdmin, handleUpdateCategory);
  router.put('/categories/:id', requireAuth, requireAdmin, handleUpdateCategory);

  router.delete('/categories/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const catId = Number(req.params.id);
    const deleted = await mutateOnlineMelaDb((db) => {
      const before = db.categories.length;
      db.categories = db.categories.filter((c) => c.id !== catId);
      return db.categories.length !== before;
    });
    if (!deleted) {
      res.status(404).json({ error: 'ক্যাটাগরি পাওয়া যায়নি।' });
      return;
    }
    res.json({ ok: true });
  });

  // 7. Incomes CRUD
  router.get('/incomes', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const db = readOnlineMelaDb();
    res.json({
      incomes: isAdminOrOwner(actor.role)
        ? db.incomes
        : db.incomes.filter((i) => i.staffId === actor.id),
    });
  });

  router.post('/incomes', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const categoryId = Number(req.body?.categoryId);
    const requestedStaffId = Number(req.body?.staffId);
    const rawAmount = parseStrictFiniteNumber(req.body?.amount);
    const date = clampDate(req.body?.date);
    const note = clampStr(req.body?.note, 300, '');

    if (rawAmount === null || rawAmount <= 0 || rawAmount > 100000000) {
      res.status(400).json({ error: 'সঠিক টাকার পরিমাণ লিখুন।' });
      return;
    }
    const amount = clampMoney(rawAmount);

    const hasCustomCommission =
      isAdminOrOwner(actor.role) &&
      req.body?.commissionAmount !== undefined &&
      req.body?.commissionAmount !== null &&
      req.body?.commissionAmount !== '';
    let parsedCustomCommission: number | null = null;
    if (hasCustomCommission) {
      parsedCustomCommission = parseStrictFiniteNumber(req.body?.commissionAmount);
      if (
        parsedCustomCommission === null ||
        parsedCustomCommission < 0 ||
        parsedCustomCommission > amount
      ) {
        res.status(400).json({ error: 'কমিশনের পরিমাণ অবশ্যই ০ থেকে মোট টাকার মধ্যে হতে হবে।' });
        return;
      }
    }

    const result = await mutateOnlineMelaDb((db) => {
      const category = db.categories.find((c) => c.id === categoryId);
      if (!category) {
        return { error: 'কাজের ক্যাটাগরি নির্বাচন করুন।', status: 400 as const };
      }

      const targetStaffId =
        isAdminOrOwner(actor.role) && requestedStaffId ? requestedStaffId : actor.id;
      const staff = db.users.find((u) => u.id === targetStaffId);
      if (!staff) {
        return { error: 'স্টাফ পাওয়া যায়নি।', status: 400 as const };
      }

      const defaultCommission = Math.round(((amount * staff.commissionRate) / 100) * 100) / 100;
      const commissionAmount =
        hasCustomCommission && parsedCustomCommission !== null
          ? clampMoney(parsedCustomCommission, amount)
          : defaultCommission;

      const now = new Date();
      const entry = {
        id: `inc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        categoryId: category.id,
        categoryName: category.name,
        staffId: staff.id,
        staffName: staff.name,
        amount,
        commissionAmount,
        date,
        entryTime: formatDisplayTime(now),
        note,
        createdAt: formatDateTimeStamp(now),
      };
      db.incomes.unshift(entry);
      return { status: 201 as const, income: entry };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ income: result.income });
  });

  const handleUpdateIncome = async (req: AuthenticatedRequest, res: Response) => {
    const incomeId = String(req.params.id);
    const rawAmount = parseStrictFiniteNumber(req.body?.amount);
    const date = clampDate(req.body?.date);
    const note = clampStr(req.body?.note, 300, '');
    const categoryId = Number(req.body?.categoryId);
    const staffId = Number(req.body?.staffId);

    if (rawAmount === null || rawAmount <= 0 || rawAmount > 100000000) {
      res.status(400).json({ error: 'সঠিক টাকার পরিমাণ দিন।' });
      return;
    }
    const amount = clampMoney(rawAmount);

    const hasCustomCommission =
      req.body?.commissionAmount !== undefined &&
      req.body?.commissionAmount !== null &&
      req.body?.commissionAmount !== '';
    let parsedCustomCommission: number | null = null;
    if (hasCustomCommission) {
      parsedCustomCommission = parseStrictFiniteNumber(req.body?.commissionAmount);
      if (
        parsedCustomCommission === null ||
        parsedCustomCommission < 0 ||
        parsedCustomCommission > amount
      ) {
        res.status(400).json({ error: 'কমিশনের পরিমাণ অবশ্যই ০ থেকে মোট টাকার মধ্যে হতে হবে।' });
        return;
      }
    }

    const result = await mutateOnlineMelaDb((db) => {
      const inc = db.incomes.find((i) => i.id === incomeId);
      if (!inc) return { error: 'ইনকাম এন্ট্রি পাওয়া যায়নি।', status: 404 as const };

      if (req.body?.categoryId !== undefined && req.body?.categoryId !== '') {
        const cat = db.categories.find((c) => c.id === categoryId);
        if (!cat) {
          return { error: 'সঠিক কাজের ক্যাটাগরি নির্বাচন করুন।', status: 400 as const };
        }
        inc.categoryId = cat.id;
        inc.categoryName = cat.name;
      }
      let staff = db.users.find((u) => u.id === inc.staffId);
      if (req.body?.staffId !== undefined && req.body?.staffId !== '') {
        const nextStaff = db.users.find((u) => u.id === staffId);
        if (!nextStaff) {
          return { error: 'স্টাফ পাওয়া যায়নি।', status: 400 as const };
        }
        inc.staffId = nextStaff.id;
        inc.staffName = nextStaff.name;
        staff = nextStaff;
      }
      inc.amount = amount;
      inc.date = date;
      inc.note = note;
      if (hasCustomCommission && parsedCustomCommission !== null) {
        inc.commissionAmount = clampMoney(parsedCustomCommission, amount);
      } else if (staff) {
        inc.commissionAmount = Math.round(((amount * staff.commissionRate) / 100) * 100) / 100;
      }
      return { status: 200 as const, income: inc };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ income: result.income });
  };
  router.patch('/incomes/:id', requireAuth, requireAdmin, handleUpdateIncome);
  router.put('/incomes/:id', requireAuth, requireAdmin, handleUpdateIncome);

  router.delete('/incomes/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const incomeId = String(req.params.id);
    const removed = await mutateOnlineMelaDb((db) => {
      const before = db.incomes.length;
      db.incomes = db.incomes.filter((i) => i.id !== incomeId);
      return db.incomes.length !== before;
    });
    if (!removed) {
      res.status(404).json({ error: 'ইনকাম এন্ট্রি পাওয়া যায়নি।' });
      return;
    }
    res.json({ ok: true });
  });

  // 8. Expenses CRUD
  router.get('/expenses', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
    const db = readOnlineMelaDb();
    res.json({ expenses: db.expenses });
  });

  router.post('/expenses', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const title = clampStr(req.body?.title, 140, '');
    const rawAmount = parseStrictFiniteNumber(req.body?.amount);
    const date = clampDate(req.body?.date);
    const note = clampStr(req.body?.note, 300, '');

    if (!title || rawAmount === null || rawAmount <= 0 || rawAmount > 100000000) {
      res.status(400).json({ error: 'খরচের বিবরণ ও সঠিক পরিমাণ লিখুন।' });
      return;
    }
    const amount = clampMoney(rawAmount);

    const expense = await mutateOnlineMelaDb((db) => {
      const entry = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        amount,
        date,
        note,
        addedById: actor.id,
        addedByName: actor.name,
        createdAt: formatDateTimeStamp(),
      };
      db.expenses.unshift(entry);
      return entry;
    });

    res.status(201).json({ expense });
  });

  router.delete('/expenses/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const expId = String(req.params.id);
    const removed = await mutateOnlineMelaDb((db) => {
      const before = db.expenses.length;
      db.expenses = db.expenses.filter((e) => e.id !== expId);
      return db.expenses.length !== before;
    });
    if (!removed) {
      res.status(404).json({ error: 'খরচের রেকর্ড পাওয়া যায়নি।' });
      return;
    }
    res.json({ ok: true });
  });

  // 9. Products & Sales CRUD
  router.get('/products', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
    const db = readOnlineMelaDb();
    res.json({ products: db.products });
  });

  router.post('/products', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const name = clampStr(req.body?.name, 140, '');
    const rawPrice = parseStrictFiniteNumber(req.body?.price);
    const rawStock =
      req.body?.stockQuantity === undefined || req.body?.stockQuantity === ''
        ? 0
        : parseStrictFiniteNumber(req.body?.stockQuantity);

    if (!name) {
      res.status(400).json({ error: 'প্রোডাক্টের নাম লিখুন।' });
      return;
    }
    if (rawPrice === null || rawPrice <= 0) {
      res.status(400).json({ error: 'সঠিক বিক্রয়মূল্য লিখুন (০ এর বেশি হতে হবে)।' });
      return;
    }
    if (rawStock === null || rawStock < 0 || !Number.isInteger(rawStock)) {
      res.status(400).json({ error: 'স্টক পরিমাণ ০ বা তার বেশি পূর্ণসংখ্যা হতে হবে।' });
      return;
    }

    const price = clampMoney(rawPrice);
    const stockQuantity = clampInt(rawStock, 0, 1000000);

    const result = await mutateOnlineMelaDb((db) => {
      const duplicate = db.products.some(
        (p) => p.name.trim().toLowerCase() === name.toLowerCase()
      );
      if (duplicate) {
        return {
          error: 'এই নামের প্রোডাক্ট ইতিমধ্যে তালিকায় আছে। স্টক বাড়াতে চাইলে প্রোডাক্টটি এডিট করুন।',
          status: 409 as const,
        };
      }
      const nextProdId = Math.max(
        db.nextIds.product,
        db.products.reduce((max, item) => Math.max(max, item.id), 0) + 1
      );
      db.nextIds.product = nextProdId + 1;
      const created = {
        id: nextProdId,
        name,
        price,
        stockQuantity,
        createdAt: formatDateTimeStamp(),
      };
      db.products.unshift(created);
      return { status: 201 as const, product: created };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ product: result.product });
  });

  const handleUpdateProduct = async (req: AuthenticatedRequest, res: Response) => {
    const prodId = Number(req.params.id);
    const name = clampStr(req.body?.name, 140, '');
    const rawPrice = parseStrictFiniteNumber(req.body?.price);
    const rawStock = parseStrictFiniteNumber(req.body?.stockQuantity);

    if (!prodId || !name) {
      res.status(400).json({ error: 'প্রোডাক্টের নাম লিখুন।' });
      return;
    }
    if (rawPrice === null || rawPrice <= 0) {
      res.status(400).json({ error: 'সঠিক বিক্রয়মূল্য লিখুন (০ এর বেশি হতে হবে)।' });
      return;
    }
    if (rawStock === null || rawStock < 0 || !Number.isInteger(rawStock)) {
      res.status(400).json({ error: 'স্টক পরিমাণ ০ বা তার বেশি পূর্ণসংখ্যা হতে হবে।' });
      return;
    }

    const price = clampMoney(rawPrice);
    const stockQuantity = clampInt(rawStock, 0, 1000000);

    const result = await mutateOnlineMelaDb((db) => {
      const p = db.products.find((item) => item.id === prodId);
      if (!p) return { error: 'প্রোডাক্ট পাওয়া যায়নি।', status: 404 as const };
      const duplicate = db.products.some(
        (item) => item.id !== prodId && item.name.trim().toLowerCase() === name.toLowerCase()
      );
      if (duplicate) {
        return { error: 'এই নামের আরেকটি প্রোডাক্ট ইতিমধ্যে আছে।', status: 409 as const };
      }
      p.name = name;
      p.price = price;
      p.stockQuantity = stockQuantity;
      for (const s of db.productSales) {
        if (s.productId === p.id) {
          s.productName = name;
        }
      }
      return { status: 200 as const, product: p };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ product: result.product });
  };
  router.patch('/products/:id', requireAuth, requireAdmin, handleUpdateProduct);
  router.put('/products/:id', requireAuth, requireAdmin, handleUpdateProduct);

  router.delete('/products/:id', requireAuth, async (_req: AuthenticatedRequest, res: Response) => {
    res.status(403).json({
      error: 'কোনো প্রোডাক্ট ডিলিট করা যাবে না। সকল প্রোডাক্ট অটোমেটিক স্থায়ীভাবে সংরক্ষিত থাকে।',
    });
  });

  router.post('/product-sales', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const productId = Number(req.body?.productId);
    const rawQty = parseStrictFiniteNumber(req.body?.quantity);
    const date = clampDate(req.body?.date);
    const requestedStaffId = Number(req.body?.staffId);

    if (rawQty === null || !Number.isInteger(rawQty) || rawQty < 1 || rawQty > 100000) {
      res.status(400).json({ error: 'সঠিক বিক্রির পরিমাণ (১ থেকে ১০০০০০ পূর্ণসংখ্যা) লিখুন।' });
      return;
    }
    const quantity = rawQty;

    const hasCustomUnitPrice =
      isAdminOrOwner(actor.role) &&
      req.body?.unitPrice !== undefined &&
      req.body?.unitPrice !== null &&
      req.body?.unitPrice !== '';
    let customUnitPrice: number | null = null;
    if (hasCustomUnitPrice) {
      customUnitPrice = parseStrictFiniteNumber(req.body?.unitPrice);
      if (customUnitPrice === null || customUnitPrice <= 0 || customUnitPrice > 100000000) {
        res.status(400).json({ error: 'সঠিক একক বিক্রয়মূল্য লিখুন।' });
        return;
      }
    }

    const hasCustomTotalPrice =
      isAdminOrOwner(actor.role) &&
      req.body?.totalPrice !== undefined &&
      req.body?.totalPrice !== null &&
      req.body?.totalPrice !== '';
    let customTotalPrice: number | null = null;
    if (hasCustomTotalPrice) {
      customTotalPrice = parseStrictFiniteNumber(req.body?.totalPrice);
      if (customTotalPrice === null || customTotalPrice <= 0 || customTotalPrice > 100000000) {
        res.status(400).json({ error: 'সঠিক মোট দাম লিখুন (০ টাকার বেশি হতে হবে)।' });
        return;
      }
    }

    const result = await mutateOnlineMelaDb((db) => {
      const product = db.products.find((p) => p.id === productId);
      if (!product) {
        return { error: 'প্রোডাক্ট নির্বাচন করুন।', status: 400 as const };
      }
      if (product.stockQuantity < quantity) {
        return {
          error: `পর্যাপ্ত স্টক নেই (বর্তমান স্টক: ${product.stockQuantity} পিস)।`,
          status: 400 as const,
        };
      }

      const targetStaffId =
        isAdminOrOwner(actor.role) && requestedStaffId ? requestedStaffId : actor.id;
      const staff = db.users.find((u) => u.id === targetStaffId) ?? actor;

      const unitPrice =
        hasCustomUnitPrice && customUnitPrice !== null
          ? clampMoney(customUnitPrice)
          : product.price;
      const totalPrice =
        hasCustomTotalPrice && customTotalPrice !== null
          ? clampMoney(customTotalPrice)
          : Math.round(unitPrice * quantity * 100) / 100;

      product.stockQuantity -= quantity;

      const now = new Date();
      const sale = {
        id: `sale-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: product.id,
        productName: product.name,
        quantity,
        unitPrice,
        totalPrice,
        staffId: staff.id,
        staffName: staff.name,
        date,
        displayDateTime: formatSaleDateTime(date, now),
        createdAt: formatDateTimeStamp(now),
      };
      db.productSales.unshift(sale);
      return { status: 201 as const, sale, product };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ sale: result.sale, product: result.product });
  });

  const handleUpdateProductSale = async (req: AuthenticatedRequest, res: Response) => {
    const saleId = String(req.params.id);
    const rawQty = parseStrictFiniteNumber(req.body?.quantity);
    const date = clampDate(req.body?.date);

    if (rawQty === null || !Number.isInteger(rawQty) || rawQty < 1 || rawQty > 100000) {
      res.status(400).json({ error: 'সঠিক বিক্রির পরিমাণ (১ থেকে ১০০০০০ পূর্ণসংখ্যা) লিখুন।' });
      return;
    }
    const quantity = rawQty;

    const hasTotalPrice =
      req.body?.totalPrice !== undefined &&
      req.body?.totalPrice !== null &&
      req.body?.totalPrice !== '';
    let parsedTotalPrice: number | null = null;
    if (hasTotalPrice) {
      parsedTotalPrice = parseStrictFiniteNumber(req.body?.totalPrice);
      if (parsedTotalPrice === null || parsedTotalPrice <= 0 || parsedTotalPrice > 100000000) {
        res.status(400).json({ error: 'সঠিক মোট দাম লিখুন (০ টাকার বেশি হতে হবে)।' });
        return;
      }
    }

    const result = await mutateOnlineMelaDb((db) => {
      const sale = db.productSales.find((s) => s.id === saleId);
      if (!sale) return { error: 'বিক্রয়ের রেকর্ড পাওয়া যায়নি।', status: 404 as const };

      const product = db.products.find((p) => p.id === sale.productId);
      const delta = quantity - sale.quantity;
      if (product) {
        if (product.stockQuantity < delta) {
          return { error: 'স্টকে পর্যাপ্ত পরিমাণ নেই।', status: 400 as const };
        }
        product.stockQuantity -= delta;
      }

      sale.quantity = quantity;
      sale.totalPrice =
        hasTotalPrice && parsedTotalPrice !== null
          ? clampMoney(parsedTotalPrice)
          : Math.round(sale.unitPrice * quantity * 100) / 100;
      sale.date = date;
      return { status: 200 as const, sale, product };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ sale: result.sale, product: result.product });
  };
  router.patch('/product-sales/:id', requireAuth, requireAdmin, handleUpdateProductSale);
  router.put('/product-sales/:id', requireAuth, requireAdmin, handleUpdateProductSale);

  router.delete('/product-sales/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const saleId = String(req.params.id);
    const result = await mutateOnlineMelaDb((db) => {
      const idx = db.productSales.findIndex((s) => s.id === saleId);
      if (idx === -1) return null;
      const [removed] = db.productSales.splice(idx, 1);
      const product = db.products.find((p) => p.id === removed.productId);
      if (product) {
        product.stockQuantity += removed.quantity;
      }
      return { ok: true };
    });
    if (!result) {
      res.status(404).json({ error: 'বিক্রয়ের রেকর্ড পাওয়া যায়নি।' });
      return;
    }
    res.json(result);
  });

  router.get('/product-sales', requireAuth, (_req: AuthenticatedRequest, res: Response) => {
    const db = readOnlineMelaDb();
    res.json({ productSales: db.productSales });
  });

  // 10. Staff Withdrawals (Admin/Ownership)
  router.get('/withdrawals', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const db = readOnlineMelaDb();
    res.json({
      withdrawals: isAdminOrOwner(actor.role)
        ? db.withdrawals
        : db.withdrawals.filter((w) => w.staffId === actor.id),
    });
  });

  router.post('/withdrawals', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const staffId = Number(req.body?.staffId);
    const rawAmount = parseStrictFiniteNumber(req.body?.amount);
    const date = clampDate(req.body?.date);
    const note = clampStr(req.body?.note, 300, '');

    if (!staffId || rawAmount === null || rawAmount <= 0 || rawAmount > 100000000) {
      res.status(400).json({ error: 'স্টাফ এবং উত্তোলনের সঠিক পরিমাণ দিন।' });
      return;
    }
    const amount = clampMoney(rawAmount);

    const result = await mutateOnlineMelaDb((db) => {
      const staff = db.users.find((u) => u.id === staffId);
      if (!staff) return { error: 'স্টাফ পাওয়া যায়নি।', status: 404 as const };
      const now = new Date();
      const entry = {
        id: `wd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        staffId: staff.id,
        staffName: staff.name,
        amount,
        date,
        entryTime: formatDisplayTime(now),
        note,
        createdAt: formatDateTimeStamp(now),
      };
      db.withdrawals.unshift(entry);
      return { status: 201 as const, withdrawal: entry };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ withdrawal: result.withdrawal });
  });

  router.delete('/withdrawals/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const wdId = String(req.params.id);
    const removed = await mutateOnlineMelaDb((db) => {
      const before = db.withdrawals.length;
      db.withdrawals = db.withdrawals.filter((w) => w.id !== wdId);
      return db.withdrawals.length !== before;
    });
    if (!removed) {
      res.status(404).json({ error: 'উত্তোলনের রেকর্ড পাওয়া যায়নি।' });
      return;
    }
    res.json({ ok: true });
  });

  // 11. Users Management (Admin & Ownership)
  router.get('/users', requireAuth, requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const db = readOnlineMelaDb();
    res.json({ users: db.users.map((u) => sanitizePublicUser(u, true)) });
  });

  router.post('/users', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const ownerId = getConfiguredOwnerId();
    const name = clampStr(req.body?.name, 80, '');
    const email = clampStr(req.body?.email, 120, '').toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const rawRole = req.body?.role;
    if (rawRole !== undefined && rawRole !== 'admin' && rawRole !== 'staff') {
      res.status(400).json({ error: 'সঠিক ইউজার রোল নির্বাচন করুন।' });
      return;
    }
    const requestedRole = rawRole === 'admin' ? 'admin' : 'staff';
    const rawPayType = req.body?.payType;
    if (rawPayType !== undefined && rawPayType !== 'commission' && rawPayType !== 'salary') {
      res.status(400).json({ error: 'সঠিক বেতন বা কমিশন সিস্টেম নির্বাচন করুন।' });
      return;
    }
    const payType = rawPayType === 'salary' ? 'salary' : 'commission';

    const rawCommission =
      payType === 'salary' ||
      req.body?.commissionRate === undefined ||
      req.body?.commissionRate === ''
        ? 0
        : parseStrictFiniteNumber(req.body?.commissionRate);
    if (rawCommission === null || rawCommission < 0 || rawCommission > 100) {
      res.status(400).json({ error: 'কমিশন রেট অবশ্যই ০ থেকে ১০০% এর মধ্যে হতে হবে।' });
      return;
    }
    const commissionRate = payType === 'salary' ? 0 : Math.round(rawCommission * 100) / 100;

    const rawSalary =
      payType === 'commission' ||
      req.body?.monthlySalary === undefined ||
      req.body?.monthlySalary === ''
        ? 0
        : parseStrictFiniteNumber(req.body?.monthlySalary);
    if (rawSalary === null || rawSalary < 0) {
      res.status(400).json({ error: 'সঠিক মাসিক বেতনের পরিমাণ লিখুন।' });
      return;
    }
    if (payType === 'salary' && rawSalary <= 0) {
      res.status(400).json({ error: 'বেতন সিস্টেম সিলেক্ট করলে ০ এর বেশি মাসিক বেতন লিখুন।' });
      return;
    }
    const monthlySalary = payType === 'salary' ? clampMoney(rawSalary) : 0;
    const avatarUrl = sanitizeAvatarDataUrl(req.body?.avatarUrl);

    if (!name || !email) {
      res.status(400).json({ error: 'নাম এবং ইমেইল / ইউজার আইডি লিখুন।' });
      return;
    }
    if (password.trim().length < 4 || password.length > 128) {
      res.status(400).json({ error: 'পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে (শুধু ফাঁকা স্পেস নয়)।' });
      return;
    }
    if (email === ownerId || name.toLowerCase() === ownerId) {
      res.status(409).json({ error: `"${ownerId}" ওনারশিপ আইডি হিসেবে সংরক্ষিত। অন্য নাম বা আইডি দিন।` });
      return;
    }
    if (requestedRole === 'admin' && actor.role !== 'ownership') {
      res.status(403).json({ error: 'শুধুমাত্র ওনারশিপ অ্যাকাউন্ট নতুন অ্যাডমিন তৈরি করতে পারবে।' });
      return;
    }

    const result = await mutateOnlineMelaDb((db) => {
      const nameLower = name.toLowerCase();
      const duplicateUser = db.users.find(
        (u) =>
          u.email.toLowerCase() === email ||
          u.name.toLowerCase() === nameLower ||
          u.email.toLowerCase() === nameLower ||
          u.name.toLowerCase() === email
      );
      if (duplicateUser) {
        return {
          error: 'এই নাম অথবা ইউজার আইডি ইতিমধ্যে অন্য অ্যাকাউন্টে ব্যবহৃত হয়েছে।',
          status: 409 as const,
        };
      }
      const nextUserId = Math.max(
        db.nextIds.user,
        db.users.reduce((max, u) => Math.max(max, u.id), 1) + 1
      );
      db.nextIds.user = nextUserId + 1;

      const created: OnlineMelaUser = {
        id: nextUserId,
        name,
        email,
        passwordHash: hashPassword(password),
        role: requestedRole,
        payType,
        commissionRate,
        monthlySalary,
        avatarUrl,
        isPermanent: Boolean(req.body?.isPermanent),
        createdAt: formatDateTimeStamp(),
      };
      db.users.push(created);
      return { status: 201 as const, user: sanitizePublicUser(created, true) };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ user: result.user });
  });

  const handleUpdateUser = async (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const ownerId = getConfiguredOwnerId();
    const targetId = Number(req.params.id);
    const name = clampStr(req.body?.name, 80, '');
    const email = clampStr(req.body?.email, 120, '').toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const requestedRole = req.body?.role === 'admin' ? 'admin' : 'staff';
    const rawPayType = req.body?.payType;
    if (rawPayType !== undefined && rawPayType !== 'commission' && rawPayType !== 'salary') {
      res.status(400).json({ error: 'সঠিক বেতন বা কমিশন সিস্টেম নির্বাচন করুন।' });
      return;
    }
    const payType = rawPayType === 'salary' ? 'salary' : 'commission';

    const rawCommission =
      payType === 'salary' ||
      req.body?.commissionRate === undefined ||
      req.body?.commissionRate === ''
        ? 0
        : parseStrictFiniteNumber(req.body?.commissionRate);

    const rawSalary =
      payType === 'commission' ||
      req.body?.monthlySalary === undefined ||
      req.body?.monthlySalary === ''
        ? 0
        : parseStrictFiniteNumber(req.body?.monthlySalary);

    if (!targetId || !name || !email) {
      res.status(400).json({ error: 'নাম এবং ইমেইল / ইউজার আইডি প্রদান করুন।' });
      return;
    }
    if (email === ownerId || name.toLowerCase() === ownerId) {
      res.status(409).json({ error: `"${ownerId}" ওনারশিপ আইডি হিসেবে সংরক্ষিত।` });
      return;
    }
    if (password.length > 0 && (password.trim().length < 4 || password.length > 128)) {
      res.status(400).json({ error: 'নতুন পাসওয়ার্ড কমপক্ষে ৪ অক্ষরের হতে হবে।' });
      return;
    }
    if (rawCommission === null || rawCommission < 0 || rawCommission > 100) {
      res.status(400).json({ error: 'কমিশন রেট অবশ্যই ০ থেকে ১০০% এর মধ্যে হতে হবে।' });
      return;
    }
    if (rawSalary === null || rawSalary < 0) {
      res.status(400).json({ error: 'সঠিক মাসিক বেতনের পরিমাণ লিখুন।' });
      return;
    }
    if (payType === 'salary' && rawSalary <= 0) {
      res.status(400).json({ error: 'বেতন সিস্টেম সিলেক্ট করলে ০ এর বেশি মাসিক বেতন লিখুন।' });
      return;
    }
    const commissionRate = payType === 'salary' ? 0 : Math.round(rawCommission * 100) / 100;
    const monthlySalary = payType === 'salary' ? clampMoney(rawSalary) : 0;

    const result = await mutateOnlineMelaDb((db) => {
      const target = db.users.find((u) => u.id === targetId);
      if (!target) return { error: 'ইউজার পাওয়া যায়নি।', status: 404 as const };
      if (target.role === 'ownership') {
        return { error: 'ওনারশিপ অ্যাকাউন্ট এখানে পরিবর্তন করা যাবে না।', status: 403 as const };
      }
      if ((target.role === 'admin' || requestedRole === 'admin') && actor.role !== 'ownership') {
        return { error: 'শুধুমাত্র ওনারশিপ অ্যাকাউন্ট অ্যাডমিন রোল পরিবর্তন করতে পারবে।', status: 403 as const };
      }

      const nameLower = name.toLowerCase();
      const duplicateUser = db.users.find(
        (u) =>
          u.id !== targetId &&
          (u.email.toLowerCase() === email ||
            u.name.toLowerCase() === nameLower ||
            u.email.toLowerCase() === nameLower ||
            u.name.toLowerCase() === email)
      );
      if (duplicateUser) {
        return {
          error: 'এই নাম অথবা ইউজার আইডি ইতিমধ্যে অন্য অ্যাকাউন্টে ব্যবহৃত হয়েছে।',
          status: 409 as const,
        };
      }

      target.name = name;
      target.email = email;
      target.role = requestedRole;
      target.payType = payType;
      target.commissionRate = commissionRate;
      target.monthlySalary = monthlySalary;
      if (typeof req.body?.isPermanent === 'boolean' && actor.role === 'ownership') {
        target.isPermanent = req.body.isPermanent;
      }
      if (password.length >= 4) {
        target.passwordHash = hashPassword(password);
      }
      if (req.body?.avatarUrl === '') {
        target.avatarUrl = '';
      } else {
        const nextAvatar = sanitizeAvatarDataUrl(req.body?.avatarUrl);
        if (nextAvatar) {
          target.avatarUrl = nextAvatar;
        }
      }

      for (const inc of db.incomes) {
        if (inc.staffId === target.id) inc.staffName = name;
      }
      for (const wd of db.withdrawals) {
        if (wd.staffId === target.id) wd.staffName = name;
      }
      for (const s of db.productSales) {
        if (s.staffId === target.id) s.staffName = name;
      }
      for (const e of db.expenses) {
        if (e.addedById === target.id) e.addedByName = name;
      }
      for (const sal of db.salaryRecords) {
        if (sal.staffId === target.id) sal.staffName = name;
      }
      for (const rec of db.loginHistory) {
        if (rec.userId === target.id) rec.userName = name;
      }

      return { status: 200 as const, user: sanitizePublicUser(target, true) };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ user: result.user });
  };
  router.patch('/users/:id', requireAuth, requireAdmin, handleUpdateUser);
  router.put('/users/:id', requireAuth, requireAdmin, handleUpdateUser);

  router.delete('/users/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const targetId = Number(req.params.id);

    const result = await mutateOnlineMelaDb((db) => {
      const target = db.users.find((u) => u.id === targetId);
      if (!target) return { error: 'ইউজার পাওয়া যায়নি।', status: 404 as const };
      if (target.role === 'ownership') {
        return { error: 'ওনারশিপ অ্যাকাউন্ট ডিলিট করা যাবে না।', status: 403 as const };
      }
      if (target.isPermanent) {
        return { error: 'পার্মানেন্ট ইউজার ডিলিট করা যাবে না।', status: 403 as const };
      }
      if (target.id === actor.id) {
        return { error: 'নিজের লগইন করা অ্যাকাউন্ট ডিলিট করা যাবে না।', status: 400 as const };
      }
      if (target.role === 'admin' && actor.role !== 'ownership') {
        return { error: 'শুধুমাত্র ওনারশিপ অ্যাকাউন্ট অ্যাডমিন ডিলিট করতে পারবে।', status: 403 as const };
      }
      db.users = db.users.filter((u) => u.id !== targetId);
      return { status: 200 as const };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true });
  });

  // 11b. Staff Salary Paid / Pending Management (Admin & Ownership Only)
  router.get('/salaries', requireAuth, requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const db = readOnlineMelaDb();
    res.json({ salaryRecords: db.salaryRecords });
  });

  router.post('/salaries', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const staffId = Number(req.body?.staffId);
    const month = clampMonth(req.body?.month);
    const rawAmount = parseStrictFiniteNumber(req.body?.amount);
    const rawStatus = req.body?.status;
    if (rawStatus !== undefined && rawStatus !== 'pending' && rawStatus !== 'paid') {
      res.status(400).json({ error: 'সঠিক বেতনের স্ট্যাটাস (pending অথবা paid) নির্বাচন করুন।' });
      return;
    }
    const status = rawStatus === 'paid' ? 'paid' : 'pending';
    const note = clampStr(req.body?.note, 300, '');

    if (!staffId) {
      res.status(400).json({ error: 'স্টাফ নির্বাচন করুন।' });
      return;
    }
    if (rawAmount === null || rawAmount <= 0 || rawAmount > 100000000) {
      res.status(400).json({ error: 'সঠিক বেতনের পরিমাণ লিখুন (০ এর বেশি)।' });
      return;
    }
    const amount = clampMoney(rawAmount);

    const result = await mutateOnlineMelaDb((db) => {
      const staff = db.users.find((u) => u.id === staffId);
      if (!staff) {
        return { error: 'স্টাফ পাওয়া যায়নি।', status: 404 as const };
      }
      const existing = db.salaryRecords.find(
        (r) => r.staffId === staffId && r.month === month
      );
      if (existing) {
        return {
          error: `${staff.name}-এর ${month} মাসের বেতনের রেকর্ড ইতিমধ্যে আছে। প্রয়োজনে সেটি আপডেট বা পেইড করুন।`,
          status: 409 as const,
        };
      }

      const now = new Date();
      const nowStamp = formatDateTimeStamp(now);
      const isPaid = status === 'paid';
      const paidDate = isPaid ? clampDate(req.body?.paidDate) : null;
      const paidTime = isPaid
        ? clampStr(req.body?.paidTime, 32, formatDisplayTime(now))
        : null;

      const record = {
        id: `sal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        staffId: staff.id,
        staffName: staff.name,
        month,
        amount,
        status: isPaid ? ('paid' as const) : ('pending' as const),
        paidDate,
        paidTime,
        paidById: isPaid ? actor.id : null,
        paidByName: isPaid ? actor.name : '',
        note,
        createdAt: nowStamp,
        updatedAt: nowStamp,
      };
      db.salaryRecords.unshift(record);
      return { status: 201 as const, salary: record };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.status(201).json({ salary: result.salary });
  });

  router.post(
    '/salaries/generate-pending',
    requireAuth,
    requireAdmin,
    async (req: AuthenticatedRequest, res: Response) => {
      const month = clampMonth(req.body?.month);
      const nowStamp = formatDateTimeStamp();

      const result = await mutateOnlineMelaDb((db) => {
        const salariedStaff = db.users.filter(
          (u) => u.role !== 'ownership' && u.payType === 'salary' && u.monthlySalary > 0
        );
        let createdCount = 0;
        for (const staff of salariedStaff) {
          const exists = db.salaryRecords.some(
            (r) => r.staffId === staff.id && r.month === month
          );
          if (exists) continue;
          db.salaryRecords.unshift({
            id: `sal-${Date.now()}-${staff.id}-${Math.random().toString(36).slice(2, 5)}`,
            staffId: staff.id,
            staffName: staff.name,
            month,
            amount: staff.monthlySalary,
            status: 'pending',
            paidDate: null,
            paidTime: null,
            paidById: null,
            paidByName: '',
            note: `${month} মাসিক বেতন`,
            createdAt: nowStamp,
            updatedAt: nowStamp,
          });
          createdCount += 1;
        }
        return { createdCount, totalSalariedStaff: salariedStaff.length };
      });

      res.json(result);
    }
  );

  const handleUpdateSalary = async (req: AuthenticatedRequest, res: Response) => {
    const actor = req.onlineMela!.user;
    const salaryId = String(req.params.id);
    const rawStatus = req.body?.status;
    if (rawStatus !== undefined && rawStatus !== 'pending' && rawStatus !== 'paid') {
      res.status(400).json({ error: 'সঠিক বেতনের স্ট্যাটাস (pending অথবা paid) নির্বাচন করুন।' });
      return;
    }
    const nextStatus = rawStatus === 'paid' ? 'paid' : rawStatus === 'pending' ? 'pending' : null;
    const rawAmount =
      req.body?.amount !== undefined && req.body?.amount !== ''
        ? parseStrictFiniteNumber(req.body?.amount)
        : undefined;

    if (rawAmount !== undefined && (rawAmount === null || rawAmount <= 0 || rawAmount > 100000000)) {
      res.status(400).json({ error: 'সঠিক বেতনের পরিমাণ লিখুন (০ এর বেশি)।' });
      return;
    }

    const hasNextMonth = typeof req.body?.month === 'string' && req.body.month.trim().length > 0;
    const parsedNextMonth = hasNextMonth ? req.body.month.trim() : null;
    if (parsedNextMonth !== null && !/^\d{4}-\d{2}$/.test(parsedNextMonth)) {
      res.status(400).json({ error: 'সঠিক মাস (YYYY-MM) প্রদান করুন।' });
      return;
    }

    const result = await mutateOnlineMelaDb((db) => {
      const rec = db.salaryRecords.find((r) => r.id === salaryId);
      if (!rec) return { error: 'বেতনের রেকর্ড পাওয়া যায়নি।', status: 404 as const };

      if (parsedNextMonth && parsedNextMonth !== rec.month) {
        const duplicate = db.salaryRecords.some(
          (r) => r.id !== rec.id && r.staffId === rec.staffId && r.month === parsedNextMonth
        );
        if (duplicate) {
          return {
            error: `${rec.staffName}-এর ${parsedNextMonth} মাসের বেতনের রেকর্ড ইতিমধ্যে আছে।`,
            status: 409 as const,
          };
        }
        rec.month = parsedNextMonth;
      }
      if (rawAmount !== undefined && rawAmount !== null) {
        rec.amount = clampMoney(rawAmount);
      }
      if (typeof req.body?.note === 'string') {
        rec.note = clampStr(req.body.note, 300, '');
      }

      const now = new Date();
      const resolvedStatus = nextStatus ?? rec.status;
      rec.status = resolvedStatus;

      if (resolvedStatus === 'paid') {
        rec.paidDate =
          typeof req.body?.paidDate === 'string' && req.body.paidDate.trim()
            ? clampDate(req.body.paidDate)
            : rec.paidDate || formatLocalDate(now);
        rec.paidTime =
          typeof req.body?.paidTime === 'string' && req.body.paidTime.trim()
            ? clampStr(req.body.paidTime, 32, formatDisplayTime(now))
            : rec.paidTime || formatDisplayTime(now);
        rec.paidById = actor.id;
        rec.paidByName = actor.name;
      } else {
        rec.paidDate = null;
        rec.paidTime = null;
        rec.paidById = null;
        rec.paidByName = '';
      }

      rec.updatedAt = formatDateTimeStamp(now);
      return { status: 200 as const, salary: rec };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ salary: result.salary });
  };
  router.patch('/salaries/:id', requireAuth, requireAdmin, handleUpdateSalary);
  router.put('/salaries/:id', requireAuth, requireAdmin, handleUpdateSalary);

  router.delete('/salaries/:id', requireAuth, requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
    const salaryId = String(req.params.id);
    const removed = await mutateOnlineMelaDb((db) => {
      const before = db.salaryRecords.length;
      db.salaryRecords = db.salaryRecords.filter((r) => r.id !== salaryId);
      return db.salaryRecords.length !== before;
    });
    if (!removed) {
      res.status(404).json({ error: 'বেতনের রেকর্ড পাওয়া যায়নি।' });
      return;
    }
    res.json({ ok: true });
  });

  // 12. Data Backup, Restore & Reset
  router.get('/backup', requireAuth, requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const db = readOnlineMelaDb();
    res.json({
      exportedAt: new Date().toISOString(),
      panel: 'Online Mela',
      categories: db.categories,
      products: db.products,
      productSales: db.productSales,
      incomes: db.incomes,
      expenses: db.expenses,
      withdrawals: db.withdrawals,
      salaryRecords: db.salaryRecords,
      staffSummary: db.users.map((u) => sanitizePublicUser(u, true)),
    });
  });

  router.post('/restore', requireAuth, requireOwnership, async (req: AuthenticatedRequest, res: Response) => {
    const payload = req.body ?? {};
    if (
      !Array.isArray(payload.categories) ||
      !Array.isArray(payload.products) ||
      !Array.isArray(payload.incomes) ||
      !Array.isArray(payload.expenses)
    ) {
      res.status(400).json({ error: 'সঠিক Online Mela ব্যাকআপ JSON ফাইল নির্বাচন করুন।' });
      return;
    }

    await mutateOnlineMelaDb((db) => {
      const restoredCats = payload.categories
        .slice(0, 200)
        .filter((c: unknown): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
        .map((c: Record<string, unknown>, idx: number) => ({
          id: clampInt(c.id, 1, 1000000) || idx + 1,
          name: clampStr(c.name, 80, 'Category'),
          createdAt: clampStr(c.createdAt, 40, formatDateTimeStamp()),
        }));
      const restoredProducts = payload.products
        .slice(0, 500)
        .filter((p: unknown): p is Record<string, unknown> => Boolean(p && typeof p === 'object'))
        .map((p: Record<string, unknown>, idx: number) => ({
          id: clampInt(p.id, 1, 1000000) || idx + 1,
          name: clampStr(p.name, 140, 'Product'),
          price: clampMoney(p.price),
          stockQuantity: clampInt(p.stockQuantity, 0, 1000000),
          createdAt: clampStr(p.createdAt, 40, formatDateTimeStamp()),
        }));

      const existingProdKeys = new Set(
        db.products.map((p) => p.name.trim().toLowerCase())
      );
      let nextProdId = Math.max(
        db.nextIds.product,
        db.products.reduce((max, p) => Math.max(max, p.id), 0) + 1
      );
      for (const rp of restoredProducts) {
        const key = rp.name.trim().toLowerCase();
        if (existingProdKeys.has(key)) continue;
        existingProdKeys.add(key);
        const alreadyHasId = db.products.some((p) => p.id === rp.id);
        const assignedId = alreadyHasId ? nextProdId++ : rp.id;
        db.products.push({ ...rp, id: assignedId });
        nextProdId = Math.max(nextProdId, assignedId + 1);
      }
      db.categories = restoredCats;
      db.productSales = Array.isArray(payload.productSales)
        ? payload.productSales
            .slice(0, 5000)
            .filter((s: unknown): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
            .map((s: Record<string, unknown>, idx: number) => ({
              id: clampStr(s.id, 80, `sale-res-${idx}`),
              productId: clampInt(s.productId, 1, 1000000),
              productName: clampStr(s.productName, 140, 'Product'),
              quantity: clampInt(s.quantity, 1, 100000),
              unitPrice: clampMoney(s.unitPrice),
              totalPrice: clampMoney(s.totalPrice),
              staffId: clampInt(s.staffId, 1, 1000000) || 1,
              staffName: clampStr(s.staffName, 80, 'Staff'),
              date: clampDate(s.date),
              displayDateTime: clampStr(s.displayDateTime, 60, clampDate(s.date)),
              createdAt: clampStr(s.createdAt, 40, formatDateTimeStamp()),
            }))
        : [];
      db.incomes = payload.incomes
        .slice(0, 5000)
        .filter((i: unknown): i is Record<string, unknown> => Boolean(i && typeof i === 'object'))
        .map((i: Record<string, unknown>, idx: number) => ({
          id: clampStr(i.id, 80, `inc-res-${idx}`),
          categoryId: clampInt(i.categoryId, 1, 1000000) || 1,
          categoryName: clampStr(i.categoryName, 80, 'Income'),
          staffId: clampInt(i.staffId, 1, 1000000) || 1,
          staffName: clampStr(i.staffName, 80, 'Staff'),
          amount: clampMoney(i.amount),
          commissionAmount: clampMoney(i.commissionAmount),
          date: clampDate(i.date),
          entryTime: clampStr(i.entryTime, 32, '12:00 PM'),
          note: clampStr(i.note, 300, ''),
          createdAt: clampStr(i.createdAt, 40, formatDateTimeStamp()),
        }));
      db.expenses = payload.expenses
        .slice(0, 5000)
        .filter((e: unknown): e is Record<string, unknown> => Boolean(e && typeof e === 'object'))
        .map((e: Record<string, unknown>, idx: number) => ({
          id: clampStr(e.id, 80, `exp-res-${idx}`),
          title: clampStr(e.title, 140, 'Expense'),
          amount: clampMoney(e.amount),
          date: clampDate(e.date),
          note: clampStr(e.note, 300, ''),
          addedById: clampInt(e.addedById, 1, 1000000) || 1,
          addedByName: clampStr(e.addedByName, 80, 'Admin'),
          createdAt: clampStr(e.createdAt, 40, formatDateTimeStamp()),
        }));
      db.withdrawals = Array.isArray(payload.withdrawals)
        ? payload.withdrawals
            .slice(0, 5000)
            .filter((w: unknown): w is Record<string, unknown> => Boolean(w && typeof w === 'object'))
            .map((w: Record<string, unknown>, idx: number) => ({
              id: clampStr(w.id, 80, `wd-res-${idx}`),
              staffId: clampInt(w.staffId, 1, 1000000) || 1,
              staffName: clampStr(w.staffName, 80, 'Staff'),
              amount: clampMoney(w.amount),
              date: clampDate(w.date),
              entryTime: clampStr(w.entryTime, 32, '12:00 PM'),
              note: clampStr(w.note, 300, ''),
              createdAt: clampStr(w.createdAt, 40, formatDateTimeStamp()),
            }))
        : [];
      db.salaryRecords = Array.isArray(payload.salaryRecords)
        ? payload.salaryRecords
            .slice(0, 5000)
            .filter((s: unknown): s is Record<string, unknown> => Boolean(s && typeof s === 'object'))
            .map((s: Record<string, unknown>, idx: number) => ({
              id: clampStr(s.id, 80, `sal-res-${idx}`),
              staffId: clampInt(s.staffId, 1, 1000000) || 1,
              staffName: clampStr(s.staffName, 80, 'Staff'),
              month: clampMonth(s.month),
              amount: clampMoney(s.amount),
              status: s.status === 'paid' ? ('paid' as const) : ('pending' as const),
              paidDate: s.status === 'paid' ? clampDate(s.paidDate) : null,
              paidTime: s.status === 'paid' ? clampStr(s.paidTime, 32, '12:00 PM') : null,
              paidById: s.status === 'paid' ? clampInt(s.paidById, 1, 1000000) || 1 : null,
              paidByName: s.status === 'paid' ? clampStr(s.paidByName, 80, 'Admin') : '',
              note: clampStr(s.note, 300, ''),
              createdAt: clampStr(s.createdAt, 40, formatDateTimeStamp()),
              updatedAt: clampStr(s.updatedAt, 40, formatDateTimeStamp()),
            }))
        : [];

      const maxCatId = db.categories.reduce((max, c) => Math.max(max, c.id), 0);
      const maxProdId = db.products.reduce((max, p) => Math.max(max, p.id), 0);
      db.nextIds.category = Math.max(db.nextIds.category, maxCatId + 1);
      db.nextIds.product = Math.max(db.nextIds.product, maxProdId + 1, nextProdId);
    });

    res.json({ ok: true });
  });

  router.post('/reset', requireAuth, requireOwnership, async (req: AuthenticatedRequest, res: Response) => {
    const currentPassword = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!currentPassword) {
      res.status(400).json({ error: 'নিশ্চিত করতে ওনারশিপ পাসওয়ার্ড লিখুন।' });
      return;
    }

    const result = await mutateOnlineMelaDb((db) => {
      if (!verifyOwnerCredentials(currentPassword, db)) {
        return { error: 'ভুল ওনারশিপ পাসওয়ার্ড।', status: 403 as const };
      }
      db.incomes = [];
      db.expenses = [];
      db.productSales = [];
      db.withdrawals = [];
      db.salaryRecords = [];
      // Products and permanent/registered users are always permanently protected and never deleted on reset.
      return { status: 200 as const };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ok: true });
  });

  return router;
}
