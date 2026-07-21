// Wraps fetch for authenticated requests: attaches the JWT and
// redirects to /admin/login when the server says the token is dead (401).
export async function apiFetch(url: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');

  const res = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  });

  if (res.status === 401) {
    localStorage.removeItem('token');
    window.location.href = '/admin/login';
    throw new Error('Unauthorized');
  }

  return res;
}
