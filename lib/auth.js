const crypto = require('crypto');

function sign(value) {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update(value).digest('hex');
}
function makeCookie() {
  const expires = Date.now() + 8 * 60 * 60 * 1000;
  const payload = String(expires);
  const token = payload + '.' + sign(payload);
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `cn_admin=${token}; HttpOnly; Path=/; SameSite=Strict; Max-Age=28800${secure}`;
}
function clearCookie() {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `cn_admin=; HttpOnly; Path=/; SameSite=Strict; Max-Age=0${secure}`;
}
function isAuthorized(req) {
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/(?:^|;\s*)cn_admin=([^;]+)/);
  if (!match || !process.env.SESSION_SECRET) return false;
  const parts = match[1].split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  if (!/^\d+$/.test(payload) || Number(payload) < Date.now()) return false;
  const expected = sign(payload);
  if (signature.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}
module.exports = { makeCookie, clearCookie, isAuthorized };
