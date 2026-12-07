-- 发愿支持手动排序：一个发愿仍是一行，只多一个序号字段。
ALTER TABLE practices ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0;

-- 存量按创建时间排成先后。序号必须互不相同，上移/下移靠交换两个序号实现。
UPDATE practices SET sort_order = (
  SELECT COUNT(*) FROM practices AS earlier
  WHERE earlier.owner_id = practices.owner_id
    AND (earlier.created_at < practices.created_at
         OR (earlier.created_at = practices.created_at AND earlier.id <= practices.id))
);
