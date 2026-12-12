-- 管理员限免活动：在指定时间段内向全员开放指定木鱼皮肤免费体验。
CREATE TABLE IF NOT EXISTS skin_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  skin_ids TEXT NOT NULL DEFAULT '[]',
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_skin_events_active
  ON skin_events (enabled, starts_at, ends_at);
