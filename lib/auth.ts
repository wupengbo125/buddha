// 鉴权纯逻辑：不依赖浏览器 / Cloudflare 上下文，可被 middleware、API route、vitest 共用。
// 仅依赖 jose 与 Web Crypto（Edge 与 Node 22 均有 globalThis.crypto）。

import { SignJWT, jwtVerify } from 'jose';

/** session 里的固定 subject：账号名不落代码，也不进 token。 */
export const SESSION_SUBJECT = 'owner';
/** 去 device_id 隔离后，所有数据写入统一归到此 id，手机 / 电脑登同一账号看到同一份。 */
export const OWNER_ID = 'owner';
export const SESSION_COOKIE = 'buddha_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 天

export interface SessionPayload {
  sub: string;
}

/** 常量时间字符串比较：不短路、长度不同也按最长长度比完，避免按字节早退泄露。 */
export function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const aa = enc.encode(a);
  const bb = enc.encode(b);
  let diff = aa.length ^ bb.length;
  const n = Math.max(aa.length, bb.length);
  for (let i = 0; i < n; i++) diff |= (aa[i] ?? 0) ^ (bb[i] ?? 0);
  return diff === 0;
}

/** 用户名错误与密码错误返回同一个结果，不区分；密码为空一律拒绝。 */
export function verifyCredentials(username: string, password: string, expectedPassword: string, expectedUsername: string): boolean {
  if (!expectedPassword || !expectedUsername) return false;
  const userOk = timingSafeEqual(username, expectedUsername);
  const passOk = timingSafeEqual(password, expectedPassword);
  return userOk && passOk;
}

/** 签名密钥从密码派生：SHA-256 取十六进制，不引入第二个 secret。 */
export async function deriveSecret(password: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function signSession(secret: string, subject = SESSION_SUBJECT): Promise<string> {
  return new SignJWT({})
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(subject)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(new TextEncoder().encode(secret));
}

/** 注册账号口令哈希：PBKDF2-SHA256，格式 pbkdf2$轮数$盐$结果。 */
const PBKDF2_ITERATIONS = 100_000;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' }, key, 256);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(new Uint8Array(bits))}`;
}

/** 校验注册口令：格式不对 / 派生失败一律 false，不抛错。 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    const [algo, rounds, saltHex, expectedHex] = stored.split('$');
    if (algo !== 'pbkdf2' || !rounds || !saltHex || !expectedHex) return false;
    const salt = Uint8Array.from(saltHex.match(/.{2}/g)!.map((byte) => parseInt(byte, 16)));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: Number(rounds), hash: 'SHA-256' }, key, 256));
    return timingSafeEqual(toHex(bits), expectedHex);
  } catch {
    return false;
  }
}

/** 校验签名 / 过期 / subject；任一不合法返回 null（一律视为未登录）。 */
export async function verifySession(token: string, secret: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret));
    // 多账号：subject 即数据归属 id；只接受主账号 'owner' 或 guest-<16位哈希>，其余一律拒绝。
    if (!payload.sub || !(payload.sub === SESSION_SUBJECT || /^guest-[0-9a-f]{16}$/.test(payload.sub))) return null;
    return { sub: payload.sub };
  } catch {
    return null;
  }
}
