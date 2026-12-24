export const API =
  process.env.NEXT_PUBLIC_API_URL || '/api/v1';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message);
  }
}

export async function api<T = any>(
  path: string,
  opts: { method?: string; body?: any } = {}
): Promise<T> {
  let res: Response;

  try {
    res = await fetch(API + path, {
      method: opts.method || 'GET',
      credentials: 'include',
      headers: opts.body
        ? { 'Content-Type': 'application/json' }
        : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(
      0,
      'Cannot reach the server. Check your connection and try again.'
    );
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(
      res.status,
      data.error || 'Request failed',
      data.code
    );
  }

  return data;
}
