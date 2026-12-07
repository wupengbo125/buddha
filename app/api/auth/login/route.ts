import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyCredentials, verifyPassword } from '@/lib/auth';
import { getAccounts, createSession, ownerFor, setSessionCookie } from '@/lib/session';
import { getEnv } from '@/lib/runtime';
import { jsonError } from '@/lib/http';

const Body = z.object({ username: z.string(), password: z.string() });

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError('输入无效', 400);

  let accounts: Awaited<ReturnType<typeof getAccounts>>;
  try {
    accounts = await getAccounts();
  } catch {
    // 密码未配置：fail-closed，明确报错，绝不生成 session、绝不静默降级。
    return jsonError('服务端未配置登录密码，请联系管理员', 500);
  }

  const isReviewLogin = process.env.NODE_ENV === 'development'
    && process.env.UI_REVIEW === '1'
    && parsed.data.username === 'abc'
    && parsed.data.password === 'abc';

  let owner: string | null = isReviewLogin ? accounts[0].owner : null;
  if (!owner) {
    const matched = accounts.find((account) => verifyCredentials(parsed.data.username, parsed.data.password, account.password, account.username));
    if (matched) {
      owner = matched.owner;
    } else {
      // 注册账号：D1 里按用户名查，PBKDF2 校验口令。
      try {
        const row = await getEnv().DB.prepare('SELECT password_hash FROM accounts WHERE username = ?').bind(parsed.data.username).first<{ password_hash: string }>();
        if (row && await verifyPassword(parsed.data.password, row.password_hash)) owner = await ownerFor(parsed.data.username);
      } catch (failure) {
        console.error('login account lookup failed', failure);
        return jsonError('服务端错误，请稍后再试', 500);
      }
    }
  }
  if (!owner) {
    // 用户名错 / 密码错：同一个通用错误，不区分。
    return jsonError('账号或密码错误', 401);
  }

  const token = await createSession(owner);
  const res = NextResponse.json({ ok: true });
  setSessionCookie(res, token, req.nextUrl.protocol === 'https:');
  return res;
}
