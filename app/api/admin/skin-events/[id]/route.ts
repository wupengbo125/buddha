import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { jsonError, readJson } from '@/lib/http';
import { getEnv } from '@/lib/runtime';
import { isAdminRequest } from '@/lib/session';
import { parseSkinIds, rowToSkinEvent, type SkinEventRow } from '@/lib/skin-events';

const PatchEventBody = z.object({
  title: z.string().trim().min(1).max(60).optional(),
  skinIds: z.array(z.string()).min(1).max(60).optional(),
  startsAt: z.string().min(1).optional(),
  endsAt: z.string().min(1).optional(),
  enabled: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminRequest(req))) return jsonError('无管理员权限', 403);
  const { id } = await context.params;
  if (!id) return jsonError('缺少活动 ID', 400);

  const parsed = PatchEventBody.safeParse(await readJson(req));
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? '参数无效', 400);
  }

  try {
    const { DB } = getEnv();
    const existing = await DB.prepare(
      'SELECT id, title, skin_ids, starts_at, ends_at, enabled, created_at, updated_at FROM skin_events WHERE id = ?',
    )
      .bind(id)
      .first<SkinEventRow>();
    if (!existing) return jsonError('活动不存在', 404);

    const nextTitle = parsed.data.title ?? existing.title;
    const nextSkins = parsed.data.skinIds ? parseSkinIds(parsed.data.skinIds) : parseSkinIds(existing.skin_ids);
    if (nextSkins.length === 0) return jsonError('请至少选择一款有效皮肤', 400);

    const startMs = Date.parse(parsed.data.startsAt ?? existing.starts_at);
    const endMs = Date.parse(parsed.data.endsAt ?? existing.ends_at);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) {
      return jsonError('结束时间必须晚于开始时间', 400);
    }

    const nextEnabled = parsed.data.enabled !== undefined ? (parsed.data.enabled ? 1 : 0) : existing.enabled;
    const now = new Date().toISOString();

    await DB.prepare(
      'UPDATE skin_events SET title = ?, skin_ids = ?, starts_at = ?, ends_at = ?, enabled = ?, updated_at = ? WHERE id = ?',
    )
      .bind(nextTitle, JSON.stringify(nextSkins), new Date(startMs).toISOString(), new Date(endMs).toISOString(), nextEnabled, now, id)
      .run();

    const updated = await DB.prepare(
      'SELECT id, title, skin_ids, starts_at, ends_at, enabled, created_at, updated_at FROM skin_events WHERE id = ?',
    )
      .bind(id)
      .first<SkinEventRow>();
    return NextResponse.json({ event: updated ? rowToSkinEvent(updated) : null });
  } catch {
    return jsonError('更新活动失败', 500);
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  if (!(await isAdminRequest(req))) return jsonError('无管理员权限', 403);
  const { id } = await context.params;
  if (!id) return jsonError('缺少活动 ID', 400);
  try {
    const { DB } = getEnv();
    await DB.prepare('DELETE FROM skin_events WHERE id = ?').bind(id).run();
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError('删除活动失败', 500);
  }
}
