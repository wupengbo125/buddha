import { NextRequest, NextResponse } from 'next/server';
import { getEnv } from './runtime';
import { jsonError, readJson } from './http';
import { practiceOwner, practiceResponse } from './practice-http';
import { deleteContent, editContent, ownedContent, ownedRow, withdrawContent } from './practice-store';
import { reviewContent } from './practice-moderation';
import { copyContent } from './practice-copy';
import { changeInteraction } from './practice-discovery';
import { z } from 'zod';

export type PracticeContext = { params: Promise<{ id: string }> };

export const detailHandlers = {
  async GET(req: NextRequest, context: PracticeContext) {
    const owner = await practiceOwner(req);
    if (!owner) return jsonError('未登录', 401);
    try { return NextResponse.json(await ownedContent(getEnv().DB, (await context.params).id, owner)); }
    catch (error) { return practiceResponse(error); }
  },
  async PATCH(req: NextRequest, context: PracticeContext) {
    const owner = await practiceOwner(req);
    if (!owner) return jsonError('未登录', 401);
    try {
      const db = getEnv().DB;
      const id = (await context.params).id;
      const previous = await ownedRow(db, id, owner);
      const edited = await editContent(db, id, owner, await readJson(req));
      return NextResponse.json(previous.approved_snapshot || previous.visibility === 'pending' ? await reviewContent(db, id, owner) : edited);
    }
    catch (error) { return practiceResponse(error); }
  },
  async POST(req: NextRequest, context: PracticeContext) {
    const owner = await practiceOwner(req);
    if (!owner) return jsonError('未登录', 401);
    try {
      const body = z.object({ action: z.enum(['publish', 'unpublish', 'copy', 'like', 'favorite', 'restart', 'zero', 'up', 'down']), enabled: z.boolean().optional().default(true) }).parse(await readJson(req));
      const id = (await context.params).id;
      if (body.action === 'like' || body.action === 'favorite') return NextResponse.json(await changeInteraction(getEnv().DB, id, owner, body.action, body.enabled));
      if (body.action === 'copy') return NextResponse.json(await copyContent(getEnv().DB, id, owner));
      if (body.action === 'zero') {
        // 归零：今日与累计清零，同时把已完成状态退回未完成。
        const now = new Date().toISOString();
        const db = getEnv().DB;
        if (!db.batch) throw new Error('D1 batch is required');
        await db.batch([
          db.prepare('UPDATE counters SET total = 0, today = 0, taps_total = 0, taps_today = 0, seconds_total = 0, seconds_today = 0, updated_at = ? WHERE id = ?').bind(now, id),
          db.prepare('UPDATE practices SET round_done = 0, rounds_done = 0, updated_at = ? WHERE id = ? AND owner_id = ?').bind(now, id, owner),
        ]);
        return NextResponse.json({ ok: true });
      }
      if (body.action === 'restart') {
        // 再念一次：累计与今日不动，把已完成轮数 +1 并清掉本轮完成状态。
        // 完成判定为 total >= (rounds_done + 1) * 目标，所以下一轮要再念满一个目标才算完成。
        const now = new Date().toISOString();
        await getEnv().DB.prepare('UPDATE practices SET round_done = 0, rounds_done = rounds_done + 1, updated_at = ? WHERE id = ? AND owner_id = ?').bind(now, id, owner).run();
        return NextResponse.json({ ok: true });
      }
      if (body.action === 'up' || body.action === 'down') {
        // 与相邻项交换序号（序号唯一，交换即完成上移/下移）；到头/到尾是空操作。
        const db = getEnv().DB;
        const mine = await db.prepare('SELECT sort_order FROM practices WHERE id = ? AND owner_id = ?').bind(id, owner).first<{ sort_order: number }>();
        if (!mine) return jsonError('发愿不存在', 404);
        const neighbor = body.action === 'up'
          ? await db.prepare('SELECT id, sort_order FROM practices WHERE owner_id = ? AND sort_order < ? ORDER BY sort_order DESC LIMIT 1').bind(owner, mine.sort_order).first<{ id: string; sort_order: number }>()
          : await db.prepare('SELECT id, sort_order FROM practices WHERE owner_id = ? AND sort_order > ? ORDER BY sort_order ASC LIMIT 1').bind(owner, mine.sort_order).first<{ id: string; sort_order: number }>();
        if (!neighbor) return NextResponse.json({ ok: true });
        const now = new Date().toISOString();
        if (!db.batch) throw new Error('D1 batch is required');
        await db.batch([
          db.prepare('UPDATE practices SET sort_order = ?, updated_at = ? WHERE id = ? AND owner_id = ?').bind(neighbor.sort_order, now, id, owner),
          db.prepare('UPDATE practices SET sort_order = ?, updated_at = ? WHERE id = ? AND owner_id = ?').bind(mine.sort_order, now, neighbor.id, owner),
        ]);
        return NextResponse.json({ ok: true });
      }
      if (body.action === 'unpublish') return NextResponse.json(await withdrawContent(getEnv().DB, id, owner));
      return NextResponse.json(await reviewContent(getEnv().DB, id, owner));
    } catch (error) { return practiceResponse(error); }
  },
  async DELETE(req: NextRequest, context: PracticeContext) {
    const owner = await practiceOwner(req);
    if (!owner) return jsonError('未登录', 401);
    try {
      const { DB, IMAGES } = getEnv();
      await deleteContent(DB, (await context.params).id, owner, IMAGES);
      return NextResponse.json({ ok: true });
    } catch (error) { return practiceResponse(error); }
  },
};
