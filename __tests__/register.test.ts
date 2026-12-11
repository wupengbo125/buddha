import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { createRequire } from 'node:module';
import { readSchemaSql, sqliteD1 } from '@/lib/local';
import { ownerFor } from '@/lib/session';

async function readJson<Result>(response: Response | Promise<Response>): Promise<Result> {
  return (await response).json() as Promise<Result>;
}

const state = vi.hoisted(() => ({ db: null as any }));
vi.mock('@/lib/runtime', () => ({ getEnv: () => ({ DB: state.db }) }));

describe('register API', () => {
  let sqlite: any;
  beforeEach(() => {
    const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
    sqlite = new DatabaseSync(':memory:');
    sqlite.exec(readSchemaSql());
    state.db = sqliteD1(sqlite);
    process.env.common_username = 'main';
    process.env.common_password = 'main-pass';
    delete process.env.account2_username;
    delete process.env.account2_password;
  });
  afterEach(() => sqlite.close());

  const request = (path: string, method = 'GET', body?: unknown, ip?: string) => new NextRequest(`http://localhost/api/${path}`, {
    method,
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    ...(ip ? { headers: { 'cf-connecting-ip': ip } } : {}),
  });
  const register = (username: string, password: string, ip = '1.1.1.1') =>
    request('auth/register', 'POST', { username, password }, ip);

  it('registers a user, stores a hashed password, seeds default practices and signs a session', async () => {
    const route = await import('@/app/api/auth/register/route');
    const res = await route.POST(register('alice', 'secret88'));
    expect(res.status).toBe(200);
    expect(res.cookies.get('muyu_session')?.value).toBeTruthy();
    const row = sqlite.prepare('SELECT password_hash FROM accounts WHERE username = ?').get('alice') as { password_hash: string };
    expect(row.password_hash.startsWith('pbkdf2$')).toBe(true);
    expect(row.password_hash).not.toContain('secret88');

    const owner = await ownerFor('alice');
    const practices = sqlite.prepare(
      'SELECT name, target, target_kind, idle_seconds, min_seconds, prompts FROM practices WHERE owner_id = ? ORDER BY sort_order ASC',
    ).all(owner) as Array<{ name: string; target: number; target_kind: string; idle_seconds: number; min_seconds: number; prompts: string }>;
    expect(practices.map((p) => p.name)).toEqual(['阿弥陀佛', '早上发愿']);
    for (const p of practices) {
      expect(p.target).toBe(10000);
      expect(p.target_kind).toBe('count');
      expect(p.idle_seconds).toBe(20);
      expect(p.min_seconds).toBe(50);
    }
    expect(JSON.parse(practices[0].prompts)).toEqual([
      '专心听自己念的声音',
      '别胡思乱想别的事',
      '别的事先放一边',
      '就听佛号这声音',
      '不要去想别的画面',
      '心神安在佛号上',
      '凝神聆听每一字',
      '不用担心其他事情',
      '念佛会越来越好',
    ]);
    expect(JSON.parse(practices[1].prompts)).toEqual([
      '愿我今日',
      '不刷短视频',
      '不妄念',
      '愿诸众生',
      '不受邪祟蛊惑',
      '得闻正法',
      '奉行正法',
    ]);
    // 触发器应同步建好 counters，新用户进首页直接可敲
    const counters = sqlite.prepare('SELECT id FROM counters WHERE id IN (SELECT id FROM practices WHERE owner_id = ?)').all(owner);
    expect(counters).toHaveLength(2);
  });

  it('rejects weak passwords, bad usernames and taken builtin names', async () => {
    const route = await import('@/app/api/auth/register/route');
    expect((await route.POST(register('alice', 'short'))).status).toBe(400);
    expect((await route.POST(register('bad name!', 'secret88'))).status).toBe(400);
    expect((await route.POST(register('main', 'secret88'))).status).toBe(409);
  });

  it('rate-limits one ip to three registrations per ten minutes', async () => {
    const route = await import('@/app/api/auth/register/route');
    for (let i = 0; i < 3; i++) expect((await route.POST(register(`spammer${i}`, 'secret88', '9.9.9.9'))).status).toBe(200);
    expect((await route.POST(register('spammer4', 'secret88', '9.9.9.9'))).status).toBe(429);
    expect((await route.POST(register('other', 'secret88', '8.8.8.8'))).status).toBe(200);
  });

  it('closes registration at ten accounts', async () => {
    const route = await import('@/app/api/auth/register/route');
    const now = new Date().toISOString();
    for (let i = 0; i < 10; i++) {
      sqlite.prepare('INSERT INTO accounts (username, password_hash, created_ip, created_at) VALUES (?, ?, ?, ?)')
        .run(`bulk${i}`, 'pbkdf2$1$aa$bb', '7.7.7.7', now);
    }
    expect((await route.POST(register('late', 'secret88'))).status).toBe(403);
  });

  it('lets a registered user log in and rejects a wrong password', async () => {
    const registerRoute = await import('@/app/api/auth/register/route');
    expect((await registerRoute.POST(register('bob', 'secret88'))).status).toBe(200);
    const loginRoute = await import('@/app/api/auth/login/route');
    const ok = await loginRoute.POST(request('auth/login', 'POST', { username: 'bob', password: 'secret88' }));
    expect(ok.status).toBe(200);
    expect(ok.cookies.get('muyu_session')?.value).toBeTruthy();
    const bad = await loginRoute.POST(request('auth/login', 'POST', { username: 'bob', password: 'wrong-pass' }));
    expect(bad.status).toBe(401);
    expect(await readJson<{ error: string }>(bad)).toMatchObject({ error: '账号或密码错误' });
  });
});
