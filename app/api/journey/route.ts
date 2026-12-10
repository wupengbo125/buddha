import { NextRequest, NextResponse } from 'next/server';
import { currentOwner, jsonError } from '@/lib/http';
import { hashSeed } from '@/lib/journey';
import { getEnv } from '@/lib/runtime';
import { journeyStats } from '@/lib/journey-stats';

/** 西游统计：壳静态化后由客户端拉取，未登录 401（middleware 统一挡）。 */
export async function GET(req: NextRequest) {
  const owner = await currentOwner(req);
  if (!owner) return jsonError('未登录', 401);
  const stats = await journeyStats(getEnv().DB, owner);
  return NextResponse.json({ ...stats, seed: hashSeed(owner) });
}
