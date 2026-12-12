import { NextRequest, NextResponse } from 'next/server';
import { isAdminRequest, requireSession } from '@/lib/session';

/** 供前端判断登录态与管理员身份；未登录也返回 200 + authenticated:false。 */
export async function GET(req: NextRequest) {
  const authenticated = await requireSession(req);
  const isAdmin = authenticated ? await isAdminRequest(req) : false;
  return NextResponse.json({ authenticated, isAdmin });
}
