const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.renta.com.ng/api/v1';

export async function adminFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('admin_access_token') || process.env.NEXT_PUBLIC_ADMIN_TOKEN
      : process.env.NEXT_PUBLIC_ADMIN_TOKEN;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  let url = cleanEndpoint.startsWith('http') ? cleanEndpoint : `${BASE_URL}${cleanEndpoint}`;

  if (url.startsWith('/')) {
    if (typeof window !== 'undefined') {
      url = `${window.location.origin}${url}`;
    } else {
      url = `http://127.0.0.1:${process.env.PORT || '3000'}${url}`;
    }
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || data.message || `HTTP error ${res.status}`);
    }

    return data as T;
  } catch (err: any) {
    console.error(`[API Error] ${endpoint}:`, err);
    throw err;
  }
}
