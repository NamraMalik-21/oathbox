// OathBox frontend -> PHP backend (XAMPP). Data is saved in the MySQL database "oathbox".
// The PHP API lives in:  C:\xampp\htdocs\oathbox\api
const BASE = 'http://localhost/oathbox'; // PHP backend (XAMPP). Change this when you go live.

// ---------- helpers ----------
const TOKEN_KEY = 'oathbox_token';
const USER_KEY = 'oathbox_user';

function getToken() {
  try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
}

function clearSession() {
  try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); } catch (e) { /* ignore */ }
}

// One place that talks to the server. Adds the login token automatically.
async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = auth ? getToken() : '';
  if (token) headers['X-OathBox-Token'] = token;

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));

  // Login expired or missing -> send the person back to the login page
  if (res.status === 401 && auth && localStorage.getItem(USER_KEY)) {
    clearSession();
    window.location.href = import.meta.env.BASE_URL + 'login';
  }
  return { res, data };
}

// --- AUTH ---
export async function registerUser({ name, email, password }) {
  const { res, data } = await request('/api/auth/register.php', {
    method: 'POST', auth: false, body: { name, email, password },
  });
  if (!res.ok) throw new Error(data.message || 'Registration failed');
  return data;
}

export async function loginUser({ email, password }) {
  const { res, data } = await request('/api/auth/login.php', {
    method: 'POST', auth: false, body: { email, password },
  });
  if (!res.ok) throw new Error(data.message || 'Login failed');
  const { token, ...user } = data.user;
  localStorage.setItem(TOKEN_KEY, token);          // kept apart so backups never contain it
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return { ...data, user };
}

export async function logoutUser() {
  try {
    await request('/api/auth/logout.php', { method: 'POST', body: {} });
  } catch (e) { console.error(e); }
  try { localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ }
}

export async function requestPasswordReset(email) {
  const { data } = await request('/api/auth/forgot_password.php', {
    method: 'POST', auth: false, body: { email },
  });
  return data;
}

export async function resetPassword({ email, token, newPassword }) {
  const { res, data } = await request('/api/auth/reset_password.php', {
    method: 'POST', auth: false, body: { email, token, newPassword },
  });
  if (!res.ok) throw new Error(data.message || 'Reset failed');
  return data;
}

// --- VAULT ---
export async function getVaultItems() {
  try {
    const { res, data } = await request('/api/vault/items.php');
    return res.ok && Array.isArray(data) ? data : [];
  } catch (err) { return []; }
}

export async function addVaultItem({ title, content, type }) {
  const { res, data } = await request('/api/vault/items.php', {
    method: 'POST', body: { title, content, type },
  });
  if (!res.ok) throw new Error(data.message || 'Failed to add item');
  return data;
}

export async function deleteVaultItem({ itemId }) {
  const { res, data } = await request('/api/vault/items.php', {
    method: 'POST', body: { action: 'delete', item_id: itemId },
  });
  if (!res.ok) throw new Error(data.message || 'Failed to delete item');
  return data;
}

// --- CONTACTS & CHECK-IN ---
export async function getContacts() {
  try {
    const { res, data } = await request('/api/contacts.php');
    return res.ok && Array.isArray(data) ? data : [];
  } catch (e) { return []; }
}

export async function addContact({ name, email, relationship }) {
  const { res, data } = await request('/api/contacts.php', {
    method: 'POST', body: { name, email, relationship },
  });
  if (!res.ok) throw new Error(data.message || 'Failed to add contact');
  return data;
}

export async function performCheckin() {
  const { res, data } = await request('/api/checkin.php', { method: 'POST', body: { action: 'checkin' } });
  if (!res.ok) throw new Error(data.message || 'Check-in failed');
  return data;
}

// --- AUDIT & SECURITY ---
export async function getAuditLog() {
  try {
    const { res, data } = await request('/api/audit.php');
    return res.ok && Array.isArray(data) ? data : [];
  } catch (e) { return []; }
}

export async function saveSecuritySettings({ passphrase, duressPin }) {
  const { res, data } = await request('/api/security.php', {
    method: 'POST', body: { action: 'save', passphrase, duress_pin: duressPin },
  });
  if (!res.ok) throw new Error(data.message || 'Failed to save security settings');
  return data;
}

export async function runReleaseDrill() {
  const { res, data } = await request('/api/security.php', { method: 'POST', body: { action: 'drill' } });
  if (!res.ok) throw new Error(data.message || 'Drill failed to start');
  return data;
}

// --- ADMIN ---
export async function getAdminData() {
  const empty = { users: [], logs: [], vault_items: [] };
  try {
    const { res, data } = await request('/api/admin.php');
    return res.ok && data.users ? data : empty;
  } catch (e) { return empty; }
}

export async function adminAction(action, userId) {
  const { res, data } = await request('/api/admin.php', { method: 'POST', body: { action, user_id: userId } });
  if (!res.ok) throw new Error(data.message || 'Action failed');
  return data;
}

export async function adminDeleteVaultItem(itemId) {
  const { res, data } = await request('/api/admin.php', {
    method: 'POST', body: { action: 'delete_vault_item', item_id: itemId },
  });
  if (!res.ok) throw new Error(data.message || 'Action failed');
  return data;
}

export async function accountAction(action, userId, newPassword = '') {
  const { res, data } = await request('/api/account.php', {
    method: 'POST', body: { action, new_password: newPassword },
  });
  if (!res.ok) throw new Error(data.message || 'Action failed');
  return data;
}

export async function unlockContactPortal(ownerEmail, passphrase) {
  const { res, data } = await request('/api/contact_portal.php', {
    method: 'POST', auth: false, body: { owner_email: ownerEmail, passphrase },
  });
  if (!res.ok) throw new Error(data.message || 'Access Denied');
  return data;
}
