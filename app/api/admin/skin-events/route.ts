import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ulid } from 'ulid';
import { jsonError, readJson } from '@/lib/http';
import { getEnv } from '@/lib/runtime';
import { isAdminRequest } from '@/lib/session';
import { parseSkinIds, rowToSkinEvent, type SkinEventRow } from '@/lib/skin-events';

const CreateEventBody = z.object({
  title: z.string().trim().min(1, '请填写活动名称').max(60, '活动名称最多 60 字'),
  skinIds: z.array(z.string()).min(1, '请至少选择一款皮肤').max(60),
  startsAt: z.string().min(1, '请填写开始时间'),
  endsAt: z.string().min(1, '请填写结束时间'),
  enabled: z.boolean().optional().default(true),
});

export async function GET(req: NextRequest) {
  if (!(await isAdminRequest(req))) return jsonError('无管理员权限', 403);
  try {
    const { DB } = getEnv();
    const res = await DB.prepare(
      'SELECT id, title, skin_ids, starts_at, ends_at, enabled, created_at, updated_at FROM skin_events ORDER BY created_at DESC',
    ).all<SkinEventRow>();
    return NextResponse.json({ events: (res.results ?? []).map(rowToSkinEvent) });
  } catch {
    return jsonError('读取活动列表失败', 500);
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminRequest(req))) return jsonError('无管理员权限', 403);
  const parsed = CreateEventBody.safeParse(await readJson(req));
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? '参数无效', 400);
  }
  const skinIds = parseSkinIds(parsed.data.skinIds);
  if (skinIds.length === 0) return jsonError('请至少选择一款有效皮肤', 400);

  const startMs = Date.parse(parsed.data.startsAt);
  const endMs = Date.parse(parsed.data.endsAt);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
    return jsonError('结束时间必须晚于开始时间', 400);
  }

  const id = ulid();
  const now = new Date().toISOString();
  const startsAt = new Date(startMs).toISOString();
  const endsAt = new Date(endMs).toISOString();

  try {
    const { DB } = getEnv();
    await DB.prepare(
      'INSERT INTO skin_events (id, title, skin_ids, starts_at, ends_at, enabled, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    )
      .bind(id, parsed.data.title, JSON.stringify(skinIds), startsAt, endsAt, parsed.data.enabled ? 1 : 0, now, now)
      .run();

    const row = await DB.prepare(
      'SELECT id, title, skin_ids, starts_at, ends_at, enabled, created_at, updated_at FROM skin_events WHERE id = ?',
    )
      .bind(id)
      .first<SkinEventRow>();
    return NextResponse.json({ event: row ? rowToSkinEvent(row) : null }, { status: 201 });
  } catch {
    return jsonError('创建活动失败', 500);
  }
}
