'use client';

import { Check, ChevronRight, EllipsisVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Practice } from '@/lib/practice-types';
import styles from './PracticePages.module.css';

export interface Wishlist {
  id: string;
  name: string;
  practiceIds: string[];
}

// 愿单封面：按名字固定取一个低饱和矿物渐变，同一个愿单每次颜色一致。
const COVERS = ['coverMoss', 'coverPine', 'coverClay', 'coverSlate', 'coverSand', 'coverInk'] as const;
export function coverOf(name: string): (typeof COVERS)[number] {
  let hash = 0;
  for (let index = 0; index < name.length; index += 1) hash = (hash * 31 + name.charCodeAt(index)) % 997;
  return COVERS[hash % COVERS.length];
}

export function WishlistSection({
  practicesCount,
  wishlists,
  activeList,
  busy,
  onSelectList,
  onOpenAllLists,
  onOpenListMenu,
}: {
  practicesCount: number;
  wishlists: Wishlist[];
  activeList: string;
  busy: boolean;
  onSelectList: (id: string) => void;
  onOpenAllLists: () => void;
  onOpenListMenu: (list: Wishlist) => void;
}) {
  const currentList = activeList === 'all' ? null : wishlists.find((entry) => entry.id === activeList) ?? null;

  return (
    <>
      <div className={styles.coverBar}>
        <button type="button" className={styles.allChip} aria-pressed={activeList === 'all'} disabled={busy} onClick={() => onSelectList('all')}>
          全部发愿 <span>{practicesCount}</span>
        </button>
        <button type="button" className={styles.allEntry} disabled={busy} onClick={onOpenAllLists}>
          全部愿单 <span>{wishlists.length}</span><ChevronRight size={14} />
        </button>
      </div>
      {wishlists.length > 0 && (
        <div className={styles.coverRow} role="group" aria-label="愿单">
          {wishlists.map((list) => (
            <button key={list.id} type="button" className={`${styles.coverCard} ${styles[coverOf(list.name)]}`} aria-pressed={activeList === list.id} disabled={busy} onClick={() => onSelectList(list.id)}>
              {activeList === list.id && <span className={styles.coverCheck}><Check size={13} /></span>}
              <b>{list.name}</b>
              <span className={styles.coverCount}>{list.practiceIds.length} 个</span>
            </button>
          ))}
        </div>
      )}
      {currentList && (
        <div className={styles.listTools}>
          <span><b>{currentList.name}</b><i>{currentList.practiceIds.length} 个发愿</i></span>
          <button type="button" className="icon-button" title="愿单操作" aria-label={`${currentList.name} 的愿单操作`} disabled={busy} onClick={() => onOpenListMenu(currentList)}>
            <EllipsisVertical size={18} />
          </button>
        </div>
      )}
    </>
  );
}

export function WishlistSheets({
  practicesCount,
  wishlists,
  activeList,
  busy,
  listMenu,
  adding,
  allListsOpen,
  listQuery,
  listEditor,
  onCloseListMenu,
  onEditList,
  onDeleteList,
  onCloseAdding,
  onToggleMembership,
  onCreateListFromAdding,
  onCloseAllLists,
  onChangeListQuery,
  onSelectList,
  onCreateListFromAll,
  onChangeListEditor,
  onSaveList,
  onCloseListEditor,
}: {
  practicesCount: number;
  wishlists: Wishlist[];
  activeList: string;
  busy: boolean;
  listMenu: Wishlist | null;
  adding: Practice | null;
  allListsOpen: boolean;
  listQuery: string;
  listEditor: { id?: string; name: string } | null;
  onCloseListMenu: () => void;
  onEditList: (list: Wishlist) => void;
  onDeleteList: (id: string) => void;
  onCloseAdding: () => void;
  onToggleMembership: (practice: Practice, listId: string) => void;
  onCreateListFromAdding: () => void;
  onCloseAllLists: () => void;
  onChangeListQuery: (q: string) => void;
  onSelectList: (id: string) => void;
  onCreateListFromAll: () => void;
  onChangeListEditor: (next: { id?: string; name: string }) => void;
  onSaveList: (event: React.FormEvent) => void;
  onCloseListEditor: () => void;
}) {
  return (
    <>
      {listMenu && <div className={styles.scrim} onClick={onCloseListMenu} />}
      {listMenu && (
        <div className={styles.sheet} role="dialog" aria-modal="true" aria-label={`${listMenu.name} 的愿单操作`}>
          <div className={styles.sheetGrab} />
          <p className={styles.sheetK}>愿单</p>
          <h2 className={styles.sheetTitle}>{listMenu.name}</h2>
          <button type="button" className={styles.sheetRow} disabled={busy} onClick={() => onEditList(listMenu)}>
            <Pencil size={18} />改名<span className={styles.sheetHint}>只改名字</span>
          </button>
          <button type="button" className={`${styles.sheetRow} ${styles.sheetDanger}`} disabled={busy} onClick={() => onDeleteList(listMenu.id)}>
            <Trash2 size={18} />删除愿单<span className={styles.sheetHint}>发愿本身不受影响</span>
          </button>
          <button type="button" className={styles.sheetCancel} onClick={onCloseListMenu}>取消</button>
        </div>
      )}

      {adding && <div className={styles.scrim} onClick={onCloseAdding} />}
      {adding && (
        <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="加入愿单">
          <div className={styles.sheetGrab} />
          <p className={styles.sheetK}>加入愿单</p>
          <h2 className={styles.sheetTitle}>{adding.name}</h2>
          {wishlists.length === 0 && <p className={styles.sheetHint} style={{ padding: '14px 20px' }}>还没有愿单，先新建一个。</p>}
          {wishlists.map((list) => {
            const inside = list.practiceIds.includes(adding.id);
            return (
              <button type="button" key={list.id} className={styles.pickRow} disabled={busy} aria-pressed={inside} onClick={() => onToggleMembership(adding, list.id)}>
                <span className={styles.grow}>{list.name}<span className={styles.meta}> · {list.practiceIds.length} 个发愿</span></span>
                {inside ? <Check size={17} /> : <Plus size={17} />}
              </button>
            );
          })}
          <button type="button" className={styles.sheetCancel} onClick={onCreateListFromAdding}>新建愿单</button>
          <button type="button" className={styles.sheetCancel} onClick={onCloseAdding}>完成</button>
        </div>
      )}

      {allListsOpen && <div className={styles.scrim} onClick={onCloseAllLists} />}
      {allListsOpen && (
        <div className={`${styles.sheet} ${styles.coverSheet}`} role="dialog" aria-modal="true" aria-label="全部愿单">
          <div className={styles.sheetGrab} />
          <div className={styles.coverSheetHead}><h2>愿单</h2><span>{wishlists.length} 个</span></div>
          <input className={`field ${styles.coverSearch}`} placeholder="搜索愿单" value={listQuery} onChange={(event) => onChangeListQuery(event.target.value)} />
          <div className={styles.coverGrid}>
            <button type="button" className={`${styles.coverTile} ${styles.coverAll} ${activeList === 'all' ? styles.coverActive : ''}`} disabled={busy} onClick={() => { onSelectList('all'); onCloseAllLists(); }}>
              <b>全部发愿</b><span>{practicesCount} 个</span>{activeList === 'all' && <Check size={16} />}
            </button>
            {wishlists.filter((list) => list.name.includes(listQuery.trim())).map((list) => (
              <button type="button" key={list.id} className={`${styles.coverTile} ${styles[coverOf(list.name)]} ${activeList === list.id ? styles.coverActive : ''}`} disabled={busy} onClick={() => { onSelectList(list.id); onCloseAllLists(); }}>
                <b>{list.name}</b><span>{list.practiceIds.length} 个</span>{activeList === list.id && <Check size={16} />}
              </button>
            ))}
          </div>
          <button type="button" className={styles.coverNew} disabled={busy} onClick={onCreateListFromAll}><Plus size={16} />新建愿单</button>
          <button type="button" className={styles.sheetCancel} onClick={onCloseAllLists}>完成</button>
        </div>
      )}

      {listEditor && <div className={styles.scrim} onClick={() => !busy && onCloseListEditor()} />}
      {listEditor && (
        <div className={styles.sheet} role="dialog" aria-modal="true" aria-label="愿单名称">
          <div className={styles.sheetGrab} />
          <p className={styles.sheetK}>愿单</p>
          <h2 className={styles.sheetTitle}>{listEditor.id ? '改名' : '新建愿单'}</h2>
          <form onSubmit={onSaveList} style={{ padding: '14px 20px 0' }}>
            <label className={styles.label} htmlFor="wishlist-name">愿单名称
              <input id="wishlist-name" className="field" maxLength={40} value={listEditor.name} onChange={(event) => onChangeListEditor({ ...listEditor, name: event.target.value })} />
            </label>
            <div className={styles.actions}>
              <button type="submit" className="primary-button" disabled={busy || !listEditor.name.trim()}>{busy ? '正在保存...' : '保存'}</button>
              <button type="button" className="secondary-button" onClick={onCloseListEditor}>取消</button>
            </div>
          </form>
          {listEditor.id && (
            <button type="button" className={`${styles.sheetCancel} ${styles.sheetDanger}`} disabled={busy} onClick={() => onDeleteList(listEditor.id!)}>
              删除这个愿单
            </button>
          )}
        </div>
      )}
    </>
  );
}
