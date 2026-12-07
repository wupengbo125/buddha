-- 注册账号：一个账号一行。不验证邮箱，用户名 + 密码直接注册。
-- created_ip 只用于注册限频，登录不看它。
CREATE TABLE IF NOT EXISTS accounts (
  username TEXT PRIMARY KEY,
  password_hash TEXT NOT NULL,
  created_ip TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);
