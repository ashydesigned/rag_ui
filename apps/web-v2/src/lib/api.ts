/**
 * قرارداد تفکیک‌شدهٔ اتصال به بک‌اند فاز ۴ (`apps.api.standalone:app`).
 * تیم طراحی UI نباید این فایل را بدون دستور صریح ویرایش کند؛
 * در حالت پیش‌فرض (`VITE_DATA_MODE=mock`) تمام داده‌ها از `src/data/mock-data.ts` خوانده می‌شوند.
 */

export type DataMode = 'mock' | 'api';

export type ChatErrorFamily =
  | 'NETWORK_OFFLINE'
  | 'TEMPORARY_UNAVAILABLE'
  | 'NOT_IN_SOURCES'
  | 'TIMEOUT'
  | 'UNUSABLE_RESPONSE'
  | 'QUOTA_OR_SESSION_EXPIRED';

export interface ProblemDetails {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  code?: string;
  trace_id?: string;
  retry_after?: number;
  fields?: Record<string, string | string[]>;
}

export interface NormalizedApiError {
  family: ChatErrorFamily;
  subKind?: 'quota' | 'session';
  status: number;
  code: string;
  messageFa: string;
  nextStepFa: string;
  traceId?: string;
  retryAfter?: number;
  fields?: Record<string, string | string[]>;
}

export interface ApiRequestOptions<TMock = unknown> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: Record<string, string>;
  mock?: () => TMock | Promise<TMock>;
}

export const API_CONFIG = {
  mode: ((import.meta.env.VITE_DATA_MODE as DataMode | undefined) ?? 'mock') as DataMode,
  baseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/+$/, '') || 'http://127.0.0.1:8000',
  timeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS || 20000),
} as const;

let runtimeTokenProvider: (() => string | null | Promise<string | null>) | null = null;

export function registerAuthTokenProvider(provider: () => string | null | Promise<string | null>): void {
  runtimeTokenProvider = provider;
}

async function resolveBearerToken(): Promise<string | null> {
  if (runtimeTokenProvider) {
    return runtimeTokenProvider();
  }
  const devToken = import.meta.env.VITE_DEV_BEARER_TOKEN as string | undefined;
  return devToken && devToken.trim().length > 0 ? devToken.trim() : null;
}

export function mapErrorToPersian(problem: Partial<ProblemDetails>, isNetworkError = false): NormalizedApiError {
  if (isNetworkError) {
    return {
      family: 'NETWORK_OFFLINE',
      status: 0,
      code: 'NETWORK_OFFLINE',
      messageFa: 'اتصال اینترنت برقرار نیست.',
      nextStepFa: 'پس از برقراری اتصال، وضعیت را بررسی کنید.',
    };
  }

  const status = problem.status ?? 500;
  const code = (problem.code || '').toUpperCase();

  if (status === 401 || code === 'UNAUTHORIZED') {
    return {
      family: 'QUOTA_OR_SESSION_EXPIRED',
      subKind: 'session',
      status,
      code: code || 'UNAUTHORIZED',
      messageFa: 'نشست شما پایان یافته است. دوباره وارد شوید.',
      nextStepFa: 'برای ادامه به صفحهٔ ورود بروید.',
      traceId: problem.trace_id,
    };
  }

  if (status === 429 || code === 'QUOTA_EXCEEDED') {
    return {
      family: 'QUOTA_OR_SESSION_EXPIRED',
      subKind: 'quota',
      status,
      code: code || 'QUOTA_EXCEEDED',
      messageFa: 'سهمیهٔ شما تمام شده است.',
      nextStepFa: 'وضعیت مصرف و گزینه‌های پلن را بررسی کنید.',
      traceId: problem.trace_id,
      retryAfter: problem.retry_after,
    };
  }

  if (status === 504 || code === 'TIMEOUT') {
    return {
      family: 'TIMEOUT',
      status,
      code: code || 'TIMEOUT',
      messageFa: 'زمان پاسخ به پایان رسید. دوباره تلاش کنید.',
      nextStepFa: 'دکمهٔ تلاش مجدد را بزنید یا چند لحظه صبر کنید.',
      traceId: problem.trace_id,
    };
  }

  if (status === 502 || code === 'UNUSABLE_RESPONSE') {
    return {
      family: 'UNUSABLE_RESPONSE',
      status,
      code: code || 'UNUSABLE_RESPONSE',
      messageFa: 'پاسخ قابل‌نمایش نبود. دوباره تلاش کنید.',
      nextStepFa: 'پرسش را با جزئیات روشن‌تر دوباره بفرستید.',
      traceId: problem.trace_id,
    };
  }

  if (status === 503 || code === 'TEMPORARY_UNAVAILABLE') {
    return {
      family: 'TEMPORARY_UNAVAILABLE',
      status,
      code: code || 'TEMPORARY_UNAVAILABLE',
      messageFa: 'سامانه موقتاً شلوغ است. چند دقیقهٔ دیگر دوباره تلاش کنید.',
      nextStepFa: 'چند دقیقه صبر کنید و دوباره امتحان کنید.',
      traceId: problem.trace_id,
      retryAfter: problem.retry_after,
    };
  }

  return {
    family: 'TEMPORARY_UNAVAILABLE',
    status,
    code: code || 'REQUEST_FAILED',
    messageFa: problem.detail || 'انجام درخواست با خطا روبه‌رو شد.',
    nextStepFa: 'اطلاعات واردشده را بررسی کنید و دوباره تلاش کنید.',
    traceId: problem.trace_id,
    fields: problem.fields,
  };
}

export class ApiClientError extends Error {
  readonly normalized: NormalizedApiError;

  constructor(normalized: NormalizedApiError) {
    super(normalized.messageFa);
    this.name = 'ApiClientError';
    this.normalized = normalized;
  }
}

function buildUrl(path: string, query?: ApiRequestOptions['query']): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_CONFIG.baseUrl}${cleanPath}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions<T> = {}): Promise<T> {
  if (API_CONFIG.mode === 'mock') {
    if (options.mock) {
      return await options.mock();
    }
    throw new Error(`[api.ts] Mock handler not provided for ${path} while VITE_DATA_MODE=mock`);
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? API_CONFIG.timeoutMs;
  const timer = window.setTimeout(() => controller.abort(new DOMException('Timeout', 'TimeoutError')), timeoutMs);

  const forwardAbort = () => controller.abort(options.signal?.reason);
  if (options.signal) {
    if (options.signal.aborted) {
      controller.abort(options.signal.reason);
    } else {
      options.signal.addEventListener('abort', forwardAbort, { once: true });
    }
  }

  try {
    const token = await resolveBearerToken();
    const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;
    const isBinary = options.body instanceof Blob || options.body instanceof ArrayBuffer;

    const headers: Record<string, string> = {
      Accept: 'application/json, application/problem+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(!isFormData && !isBinary && options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers ?? {}),
    };

    const response = await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers,
      body:
        options.body === undefined
          ? undefined
          : isFormData || isBinary
            ? (options.body as BodyInit)
            : JSON.stringify(options.body),
      signal: controller.signal,
    });

    if (!response.ok) {
      let problem: Partial<ProblemDetails> = { status: response.status };
      try {
        const parsed = (await response.json()) as Partial<ProblemDetails>;
        problem = { ...parsed, status: parsed.status ?? response.status };
      } catch {
        // non-JSON response
      }
      throw new ApiClientError(mapErrorToPersian(problem, false));
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return (await response.json()) as T;
    }
    return (await response.blob()) as unknown as T;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    if (err instanceof DOMException && err.name === 'TimeoutError') {
      throw new ApiClientError(mapErrorToPersian({ status: 504, code: 'TIMEOUT' }, false));
    }
    throw new ApiClientError(mapErrorToPersian({ status: 0 }, true));
  } finally {
    window.clearTimeout(timer);
    options.signal?.removeEventListener('abort', forwardAbort);
  }
}

export const PHASE4_ENDPOINTS = {
  coach: {
    turns: '/v1/coach/turns',
    turnStatus: '/v1/coach/turns/status',
    turnCancel: '/v1/coach/turns/cancel',
    turnHistory: '/v1/coach/turns/history',
    executeAction: '/v1/coach/chat-actions/execute',
    ingestEvent: '/v1/coach/events/ingest',
  },
  profile: { base: '/v1/profile', memory: '/v1/profile/memory', memarSummary: '/v1/profile/memar-summary' },
  coaching: { roadmap: '/v1/coaching/roadmap', roadmapRefresh: '/v1/coaching/roadmap/refresh', checkin: '/v1/coaching/checkin' },
  actions: '/v1/actions',
  worksheets: '/v1/worksheets',
  ledger: {
    base: '/v1/ledger',
    monthly: '/v1/ledger/monthly',
    smsPreview: '/v1/ledger/sms/preview',
    smsConfirm: '/v1/ledger/sms/confirm',
    tabularPreview: '/v1/ledger/tabular/preview',
    tabularConfirm: '/v1/ledger/tabular/confirm',
  },
  documents: { base: '/v1/documents', upload: '/v1/documents/upload' },
  assessments: { hub: '/v1/assessments/hub', packs: '/v1/assessments/packs', active: '/v1/assessments/active', draft: '/v1/assessments/draft', submit: '/v1/assessments/submit' },
  learning: { dashboard: '/v1/learning', courses: '/v1/learning/courses', activity: '/v1/learning/activity', preferences: '/v1/learning/preferences', quiz: '/v1/learning/quiz', certificate: '/v1/learning/certificate', verify: '/v1/learning/verify', coach: '/v1/learning/coach' },
  reviews: { my: '/v1/reviews/my', request: '/v1/reviews/request', consultation: '/v1/reviews/consultation' },
  billing: { plans: '/v1/billing/plans', usage: '/v1/billing/usage', payments: '/v1/billing/payments', coachAccess: '/v1/coach-access' },
  support: '/v1/support/tickets',
  qaBank: '/v1/qa-bank',
  specialist: { reviews: '/v1/specialist/reviews', enrichmentDrafts: '/v1/specialist/enrichment/drafts' },
  admin: { overview: '/v1/admin/overview', users: '/v1/admin/users', settings: '/v1/admin/settings', plans: '/v1/admin/billing/plans', tickets: '/v1/admin/support/tickets', assessmentPacks: '/v1/admin/assessment-packs', enrichmentQueue: '/v1/admin/enrichment/queue', enrichmentDrafts: '/v1/admin/enrichment/drafts' },
  hrReport: '/v1/hr/report',
} as const;
