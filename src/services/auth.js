// Talks to server/index.js. The session is an HttpOnly cookie.
async function call(path, method = 'GET', body) {
  const res = await fetch(`/api/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

export const auth = {
  me: () => call('auth/me'),
  register: ({ name, email, password }) => call('auth/register', 'POST', { name, email, password }),
  login: ({ email, password }) => call('auth/login', 'POST', { email, password }),
  logout: () => call('auth/logout', 'POST'),
  rename: (name) => call('account', 'PATCH', { name }),
  changePassword: (old, password) => call('account/password', 'POST', { old, password }),
  subscribe: (plan) => call('account/subscribe', 'POST', { plan }),
  list: () => call('admin/users'),
  update: (id, data) => call(`admin/users/${id}`, 'PATCH', data),
  remove: (id) => call(`admin/users/${id}`, 'DELETE'),
  setOpenAccess: (openAccess) => call('admin/settings', 'PATCH', { openAccess }),
};
