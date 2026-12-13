import type {
  OnlineMelaBootstrapPayload,
  OnlineMelaCategory,
  OnlineMelaExpense,
  OnlineMelaIncome,
  OnlineMelaPayType,
  OnlineMelaProduct,
  OnlineMelaProductSale,
  OnlineMelaRole,
  OnlineMelaSalaryRecord,
  OnlineMelaSalaryStatus,
  OnlineMelaUser,
  OnlineMelaWithdrawal,
} from './types';

async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    token?: string | null;
    body?: unknown;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(`/api/onlinemela${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = (await response.json().catch(() => ({}))) as T & {
    error?: string;
    needsOwnerSetup?: boolean;
  };
  if (!response.ok) {
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data;
}

export const onlineMelaApi = {
  getAuthStatus: () =>
    apiRequest<{ needsOwnerSetup: boolean; ownerUsername: string }>('/auth/status'),

  claimOwner: (username: string, password: string) =>
    apiRequest<{ token: string; user: OnlineMelaUser }>('/auth/claim-owner', {
      method: 'POST',
      body: { username, password },
    }),

  login: (username: string, password: string) =>
    apiRequest<{ token: string; user: OnlineMelaUser }>('/auth/login', {
      method: 'POST',
      body: { username, password },
    }),

  logout: (token: string) =>
    apiRequest<{ ok: boolean }>('/auth/logout', { method: 'POST', token }),

  bootstrap: (token: string) =>
    apiRequest<OnlineMelaBootstrapPayload>('/bootstrap', { token }),

  createCategory: (token: string, name: string) =>
    apiRequest<{ category: OnlineMelaCategory }>('/categories', {
      method: 'POST',
      token,
      body: { name },
    }),

  updateCategory: (token: string, id: number, name: string) =>
    apiRequest<{ category: OnlineMelaCategory }>(`/categories/${id}`, {
      method: 'PATCH',
      token,
      body: { name },
    }),

  deleteCategory: (token: string, id: number) =>
    apiRequest<{ ok: boolean }>(`/categories/${id}`, {
      method: 'DELETE',
      token,
    }),

  createIncome: (
    token: string,
    payload: {
      categoryId: number;
      staffId?: number;
      amount: number;
      commissionAmount?: number | '';
      date: string;
      note: string;
    }
  ) =>
    apiRequest<{ income: OnlineMelaIncome }>('/incomes', {
      method: 'POST',
      token,
      body: payload,
    }),

  updateIncome: (
    token: string,
    id: string,
    payload: {
      categoryId: number;
      staffId: number;
      amount: number;
      commissionAmount?: number | '';
      date: string;
      note: string;
    }
  ) =>
    apiRequest<{ income: OnlineMelaIncome }>(`/incomes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      token,
      body: payload,
    }),

  deleteIncome: (token: string, id: string) =>
    apiRequest<{ ok: boolean }>(`/incomes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
    }),

  createExpense: (
    token: string,
    payload: { title: string; amount: number; date: string; note: string }
  ) =>
    apiRequest<{ expense: OnlineMelaExpense }>('/expenses', {
      method: 'POST',
      token,
      body: payload,
    }),

  deleteExpense: (token: string, id: string) =>
    apiRequest<{ ok: boolean }>(`/expenses/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
    }),

  createProduct: (
    token: string,
    payload: { name: string; price: number; stockQuantity: number }
  ) =>
    apiRequest<{ product: OnlineMelaProduct }>('/products', {
      method: 'POST',
      token,
      body: payload,
    }),

  updateProduct: (
    token: string,
    id: number,
    payload: { name: string; price: number; stockQuantity: number }
  ) =>
    apiRequest<{ product: OnlineMelaProduct }>(`/products/${id}`, {
      method: 'PATCH',
      token,
      body: payload,
    }),

  deleteProduct: (token: string, id: number) =>
    apiRequest<{ ok: boolean }>(`/products/${id}`, {
      method: 'DELETE',
      token,
    }),

  createProductSale: (
    token: string,
    payload: {
      productId: number;
      quantity: number;
      unitPrice?: number;
      totalPrice?: number;
      staffId?: number;
      date: string;
    }
  ) =>
    apiRequest<{ sale: OnlineMelaProductSale; product: OnlineMelaProduct }>(
      '/product-sales',
      {
        method: 'POST',
        token,
        body: payload,
      }
    ),

  updateProductSale: (
    token: string,
    id: string,
    payload: { quantity: number; totalPrice: number; date: string }
  ) =>
    apiRequest<{ sale: OnlineMelaProductSale; product?: OnlineMelaProduct }>(
      `/product-sales/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        token,
        body: payload,
      }
    ),

  deleteProductSale: (token: string, id: string) =>
    apiRequest<{ ok: boolean }>(`/product-sales/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
    }),

  createWithdrawal: (
    token: string,
    payload: { staffId: number; amount: number; date: string; note: string }
  ) =>
    apiRequest<{ withdrawal: OnlineMelaWithdrawal }>('/withdrawals', {
      method: 'POST',
      token,
      body: payload,
    }),

  deleteWithdrawal: (token: string, id: string) =>
    apiRequest<{ ok: boolean }>(`/withdrawals/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
    }),

  createUser: (
    token: string,
    payload: {
      name: string;
      email: string;
      password: string;
      role: Exclude<OnlineMelaRole, 'ownership'>;
      payType: OnlineMelaPayType;
      commissionRate: number;
      monthlySalary: number;
      avatarUrl: string;
      isPermanent?: boolean;
    }
  ) =>
    apiRequest<{ user: OnlineMelaUser }>('/users', {
      method: 'POST',
      token,
      body: payload,
    }),

  updateUser: (
    token: string,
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
  ) =>
    apiRequest<{ user: OnlineMelaUser }>(`/users/${id}`, {
      method: 'PATCH',
      token,
      body: payload,
    }),

  deleteUser: (token: string, id: number) =>
    apiRequest<{ ok: boolean }>(`/users/${id}`, {
      method: 'DELETE',
      token,
    }),

  createSalary: (
    token: string,
    payload: {
      staffId: number;
      month: string;
      amount: number;
      status: OnlineMelaSalaryStatus;
      paidDate?: string;
      paidTime?: string;
      note: string;
    }
  ) =>
    apiRequest<{ salary: OnlineMelaSalaryRecord }>('/salaries', {
      method: 'POST',
      token,
      body: payload,
    }),

  generatePendingSalaries: (token: string, month: string) =>
    apiRequest<{ createdCount: number; totalSalariedStaff: number }>(
      '/salaries/generate-pending',
      {
        method: 'POST',
        token,
        body: { month },
      }
    ),

  updateSalary: (
    token: string,
    id: string,
    payload: {
      amount?: number;
      status?: OnlineMelaSalaryStatus;
      paidDate?: string;
      paidTime?: string;
      month?: string;
      note?: string;
    }
  ) =>
    apiRequest<{ salary: OnlineMelaSalaryRecord }>(`/salaries/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      token,
      body: payload,
    }),

  deleteSalary: (token: string, id: string) =>
    apiRequest<{ ok: boolean }>(`/salaries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      token,
    }),

  getBackup: (token: string) =>
    apiRequest<Record<string, unknown>>('/backup', { token }),

  restoreBackup: (token: string, payload: unknown) =>
    apiRequest<{ ok: boolean }>('/restore', {
      method: 'POST',
      token,
      body: payload,
    }),

  resetDatabase: (
    token: string,
    payload: { password: string; resetProducts: boolean }
  ) =>
    apiRequest<{ ok: boolean }>('/reset', {
      method: 'POST',
      token,
      body: payload,
    }),

  subscribeEvents: (
    token: string,
    handlers: {
      onConnected?: (revision: number) => void;
      onChange: (revision: number) => void;
      onUnauthorized?: () => void;
      signal: AbortSignal;
    }
  ) => {
    const runStream = async () => {
      let attempt = 0;
      while (!handlers.signal.aborted) {
        try {
          const response = await fetch('/api/onlinemela/events', {
            method: 'GET',
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: 'text/event-stream',
            },
            cache: 'no-store',
            signal: handlers.signal,
          });

          if (response.status === 401) {
            handlers.onUnauthorized?.();
            return;
          }
          if (!response.ok || !response.body) {
            throw new Error(`Event stream failed (${response.status})`);
          }

          attempt = 0;
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';

          while (!handlers.signal.aborted) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const blocks = buffer.split(/\r?\n\r?\n/);
            buffer = blocks.pop() ?? '';
            for (const block of blocks) {
              for (const line of block.split(/\r?\n/)) {
                if (!line.startsWith('data:')) continue;
                const rawJson = line.slice(5).trim();
                if (!rawJson) continue;
                try {
                  const parsed = JSON.parse(rawJson) as {
                    type?: string;
                    revision?: number;
                  };
                  if (parsed.type === 'connected' && typeof parsed.revision === 'number') {
                    handlers.onConnected?.(parsed.revision);
                  } else if (parsed.type === 'changed' && typeof parsed.revision === 'number') {
                    handlers.onChange(parsed.revision);
                  }
                } catch {
                  // Ignore malformed SSE payload
                }
              }
            }
          }
        } catch {
          if (handlers.signal.aborted) return;
        }

        if (handlers.signal.aborted) return;
        const delayMs = Math.min(4000, 700 * Math.pow(1.6, attempt));
        attempt += 1;
        await new Promise<void>((resolve) => {
          const timer = window.setTimeout(resolve, delayMs);
          handlers.signal.addEventListener(
            'abort',
            () => {
              window.clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
        });
      }
    };

    void runStream();
  },
};
