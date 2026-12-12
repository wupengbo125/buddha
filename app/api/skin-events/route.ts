import { NextRequest, NextResponse } from 'next/server';
import { currentOwner, jsonError } from '@/lib/http';
import { getEnv } from '@/lib/runtime';
import {
  buildActiveSkinEventsPayload,
  rowToSkinEvent,
  type SkinEventRow,
} from '@/lib/skin-events';

/** 当前生效的限免活动与全员免费体验皮肤列表（登录用户可读）。 */
export async function GET(req: NextRequest) {
  const owner = await currentOwner(req);
  if (!owner) return jsonError('未登录', 401);
  try {
    const { DB } = getEnv();
    const res = await DB.prepare(
      'SELECT id, title, skin_ids, starts_at, ends_at, enabled, created_at, updated_at FROM skin_events WHERE enabled = 1 ORDER BY created_at DESC',
    ).all<SkinEventRow>();
    const events = (res.results ?? []).map(rowToSkinEvent);
    return NextResponse.json(buildActiveSkinEventsPayload(events));
  } catch {
    return NextResponse.json({ events: [], freeSkinIds: [] });
  }
}
