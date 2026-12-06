/**
 * End-to-end API tests. Requires a MongoDB instance:
 *   MONGODB_URI=mongodb://127.0.0.1:27017/cvcraft_test npm test
 * The test database is dropped at the end.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI ||= 'mongodb://127.0.0.1:27017/cvcraft_test';
process.env.JWT_SECRET ||= 'test_secret_that_is_definitely_long_enough_123456';
process.env.ADMIN_EMAIL = 'admin@test.dev';
process.env.ADMIN_PASSWORD = 'AdminPass123';
process.env.CLIENT_URL = 'http://localhost:5173';

const { default: app } = await import('../index.js');
let server; let base;
const state = {};

const api = async (method, path, { body, token } = {}) => {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json() };
};

before(async () => {
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
  await api('GET', '/categories'); // triggers connection + seeding
});

after(async () => {
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
  server.close();
});

test('seeds built-in categories and templates', async () => {
  const c = await api('GET', '/categories');
  assert.ok(c.data.categories.length >= 17);
  const t = await api('GET', '/templates');
  assert.ok(t.data.templates.length >= 20);
  const one = await api('GET', '/categories/seo-specialist');
  assert.ok(one.data.category.skills.technical.includes('Keyword Research'));
  const filtered = await api('GET', '/templates?category=web-developer&ats=true');
  assert.ok(filtered.data.templates.every((x) => x.isAtsFriendly));
});

test('register validates input and rejects duplicates', async () => {
  const bad = await api('POST', '/auth/register', { body: { name: 'A', email: 'nope', password: '123' } });
  assert.equal(bad.status, 400);
  const ok = await api('POST', '/auth/register', { body: { name: 'Jane Doe', email: 'jane@test.dev', password: 'Password123' } });
  assert.equal(ok.status, 201);
  assert.ok(ok.data.token);
  assert.equal(ok.data.user.password, undefined);
  state.token = ok.data.token;
  const dup = await api('POST', '/auth/register', { body: { name: 'Jane Doe', email: 'jane@test.dev', password: 'Password123' } });
  assert.equal(dup.status, 409);
});

test('login, me, and wrong password', async () => {
  const wrong = await api('POST', '/auth/login', { body: { email: 'jane@test.dev', password: 'WrongPass1' } });
  assert.equal(wrong.status, 401);
  const ok = await api('POST', '/auth/login', { body: { email: 'jane@test.dev', password: 'Password123' } });
  assert.equal(ok.status, 200);
  state.token = ok.data.token;
  const me = await api('GET', '/auth/me', { token: state.token });
  assert.equal(me.data.user.email, 'jane@test.dev');
  assert.equal((await api('GET', '/auth/me')).status, 401);
});

test('CV CRUD, sanitization, duplicate and ownership', async () => {
  const create = await api('POST', '/cvs', {
    token: state.token,
    body: { title: 'My CV', category: 'web-developer', template: 'modern-professional', personal: { fullName: 'Jane <script>alert(1)</script>Doe', $where: 'x' }, experience: [{ jobTitle: 'Dev' }] },
  });
  assert.equal(create.status, 201);
  assert.equal(create.data.cv.personal.fullName, 'Jane Doe');
  state.cvId = create.data.cv._id;
  const upd = await api('PUT', `/cvs/${state.cvId}`, { token: state.token, body: { template: 'ats-friendly', customization: { fontSize: 11 } } });
  assert.equal(upd.data.cv.template, 'ats-friendly');
  assert.equal(upd.data.cv.experience[0].jobTitle, 'Dev'); // switching template keeps data
  const dup = await api('POST', `/cvs/${state.cvId}/duplicate`, { token: state.token });
  assert.equal(dup.status, 201);
  assert.match(dup.data.cv.title, /Copy/);
  const list = await api('GET', '/cvs', { token: state.token });
  assert.equal(list.data.cvs.length, 2);
  const dl = await api('POST', `/cvs/${state.cvId}/download`, { token: state.token });
  assert.equal(dl.data.downloads, 1);

  const other = await api('POST', '/auth/register', { body: { name: 'Mallory', email: 'mallory@test.dev', password: 'Password123' } });
  const forbidden = await api('GET', `/cvs/${state.cvId}`, { token: other.data.token });
  assert.equal(forbidden.status, 403);
  const bogus = await api('POST', '/cvs', { token: state.token, body: { category: 'nope', template: 'modern-professional' } });
  assert.equal(bogus.status, 400);
  const del = await api('DELETE', `/cvs/${dup.data.cv._id}`, { token: state.token });
  assert.equal(del.status, 200);
});

test('password reset & email verification flows', async () => {
  const { default: User } = await import('../models/User.js');
  const { createRandomToken } = await import('../utils/helper.js');
  const fp = await api('POST', '/auth/forgot-password', { body: { email: 'jane@test.dev' } });
  assert.equal(fp.status, 200);
  const { raw, hashed } = createRandomToken();
  await User.updateOne({ email: 'jane@test.dev' }, { resetPasswordToken: hashed, resetPasswordExpires: Date.now() + 60000 });
  const reset = await api('POST', '/auth/reset-password', { body: { token: raw, password: 'NewPassword456' } });
  assert.equal(reset.status, 200);
  // old token invalidated
  assert.equal((await api('GET', '/auth/me', { token: state.token })).status, 401);
  state.token = reset.data.token;
  const v = createRandomToken();
  await User.updateOne({ email: 'jane@test.dev' }, { isVerified: false, verificationToken: v.hashed, verificationExpires: Date.now() + 60000 });
  const verify = await api('POST', '/auth/verify-email', { body: { token: v.raw } });
  assert.equal(verify.data.user.isVerified, true);
});

test('profile, saved templates, AI suggestions', async () => {
  const p = await api('PUT', '/users/profile', { token: state.token, body: { name: 'Jane Smith', headline: 'Web Developer' } });
  assert.equal(p.data.user.name, 'Jane Smith');
  const tpls = await api('GET', '/templates');
  const toggle = await api('POST', `/users/saved-templates/${tpls.data.templates[0]._id}`, { token: state.token });
  assert.equal(toggle.data.saved, true);
  const ai = await api('POST', '/ai/summary', { body: { kind: 'summary', category: 'web-developer', personal: { title: 'Web Developer' }, skills: { technical: [{ name: 'React.js' }] }, experience: [] } });
  assert.equal(ai.data.suggestions.length, 3);
  assert.ok(ai.data.suggestions.every((s) => !/\d+%/.test(s))); // no invented metrics
});

test('admin routes are role protected', async () => {
  assert.equal((await api('GET', '/admin/dashboard', { token: state.token })).status, 403);
  const admin = await api('POST', '/auth/login', { body: { email: 'admin@test.dev', password: 'AdminPass123' } });
  assert.equal(admin.data.user.role, 'admin');
  const t = admin.data.token;
  const dash = await api('GET', '/admin/dashboard', { token: t });
  assert.ok(dash.data.stats.totalUsers >= 3);
  assert.equal(dash.data.stats.totalDownloads, 1);
  const users = await api('GET', '/admin/users?search=jane', { token: t });
  assert.equal(users.data.users.length, 1);
  const newTpl = await api('POST', '/templates', { token: t, body: { name: 'Ocean Blue', layout: 'modern', style: 'Modern', isPremium: true, defaults: { primaryColor: '#0077b6' } } });
  assert.equal(newTpl.status, 201);
  const badTpl = await api('POST', '/templates', { token: t, body: { name: 'Broken', layout: 'nope' } });
  assert.equal(badTpl.status, 400);
  const edit = await api('PUT', `/templates/${newTpl.data.template._id}`, { token: t, body: { isPremium: false } });
  assert.equal(edit.data.template.isPremium, false);
  assert.equal(edit.data.template.defaults.primaryColor, '#0077b6');
  assert.equal((await api('DELETE', `/templates/${newTpl.data.template._id}`, { token: t })).status, 200);
  const cat = await api('POST', '/categories', { token: t, body: { name: 'Project Manager', icon: 'ClipboardList', color: '#123456' } });
  assert.equal(cat.data.category.slug, 'project-manager');
  assert.equal((await api('DELETE', `/categories/${cat.data.category._id}`, { token: t })).status, 200);
  const s = await api('PUT', '/admin/settings', { token: t, body: { monetizationEnabled: true } });
  assert.equal(s.data.settings.monetizationEnabled, true);
  // premium template now blocked for free users
  const prem = await api('PUT', `/cvs/${state.cvId}`, { token: state.token, body: { template: 'executive' } });
  assert.equal(prem.status, 402);
  const cvs = await api('GET', '/admin/cvs', { token: t });
  assert.ok(cvs.data.total >= 1);
});

test('logout invalidates token; delete account', async () => {
  const lo = await api('POST', '/auth/logout', { token: state.token });
  assert.equal(lo.status, 200);
  assert.equal((await api('GET', '/users/profile', { token: state.token })).status, 401);
  const login = await api('POST', '/auth/login', { body: { email: 'jane@test.dev', password: 'NewPassword456' } });
  const del = await api('DELETE', '/users/account', { token: login.data.token, body: { password: 'NewPassword456' } });
  assert.equal(del.status, 200);
});
