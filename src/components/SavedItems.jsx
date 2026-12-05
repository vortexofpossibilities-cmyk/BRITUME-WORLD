import React, { useCallback, useEffect, useState } from 'react';
import {
  Bookmark, RefreshCw, Trash2, ArrowUp, ArrowDown,
  ExternalLink, Globe2, Video, ShoppingBag, FileText
} from 'lucide-react';
import { supabase } from '../lib/supabase';

const TYPE_LABELS = {
  web_page: 'Website',
  post: 'Post',
  video: 'Video',
  marketplace_item: 'Marketplace item'
};

const TYPE_ICONS = {
  web_page: Globe2,
  post: FileText,
  video: Video,
  marketplace_item: ShoppingBag
};

export default function SavedItems({ onNotice }) {
  const [items, setItems] = useState([]);
  const [sort, setSort] = useState('oldest');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  const notify = message => {
    if (onNotice) onNotice(message);
  };

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      const currentUser = authData?.user || null;
      setUser(currentUser);

      if (!currentUser) {
        setItems([]);
        return;
      }

      let request = supabase
        .from('saved_items')
        .select('*')
        .eq('user_id', currentUser.id);

      request = sort === 'custom'
        ? request.order('sort_order', { ascending: true }).order('created_at', { ascending: true })
        : request.order('created_at', { ascending: true });

      const { data, error } = await request;
      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      notify(error.message || 'Could not load saved items.');
    } finally {
      setLoading(false);
    }
  }, [sort]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const removeItem = async id => {
    const { error } = await supabase.from('saved_items').delete().eq('id', id);
    if (error) {
      notify(error.message || 'Could not remove this item.');
      return;
    }
    setItems(current => current.filter(item => item.id !== id));
    notify('Item removed from Saved.');
  };

  const moveItem = async (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= items.length) return;

    const reordered = [...items];
    [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
    const updates = reordered.map((item, position) => ({
      id: item.id,
      sort_order: (position + 1) * 10
    }));

    setItems(reordered.map((item, position) => ({
      ...item,
      sort_order: (position + 1) * 10
    })));

    for (const update of updates) {
      const { error } = await supabase
        .from('saved_items')
        .update({ sort_order: update.sort_order })
        .eq('id', update.id);
      if (error) {
        notify(error.message || 'Could not save the new order.');
        await loadItems();
        return;
      }
    }
  };

  if (loading) {
    return (
      <section className="content-panel">
        <div className="empty-state"><RefreshCw size={25} /><b>Loading saved items…</b></div>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="content-panel">
        <div className="empty-state">
          <Bookmark size={35} />
          <b>Sign in to view Saved items</b>
          <p>Your saved websites, posts, videos and marketplace items are linked to your account.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="content-panel">
      <div className="section-heading">
        <div>
          <h1 className="section-title">Saved items</h1>
          <p className="muted">{items.length} saved {items.length === 1 ? 'item' : 'items'}</p>
        </div>
        <button className="secondary-button" onClick={loadItems}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="browser-tools">
        <button
          className={sort === 'oldest' ? 'active' : ''}
          onClick={() => setSort('oldest')}
        >Oldest first</button>
        <button
          className={sort === 'custom' ? 'active' : ''}
          onClick={() => setSort('custom')}
        >Custom order</button>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <Bookmark size={35} />
          <b>No saved items yet</b>
          <p>Use the Save website button in Browser. Saved posts, videos and marketplace items will also appear here when their save actions are connected.</p>
        </div>
      ) : (
        <div className="saved-items-list">
          {items.map((item, index) => {
            const ItemIcon = TYPE_ICONS[item.content_type] || Bookmark;
            return (
              <article className="power-update-item" key={item.id}>
                <div className="power-update-meta">
                  <span><ItemIcon size={14} /> {TYPE_LABELS[item.content_type] || item.content_type}</span>
                  <span>{new Date(item.created_at).toLocaleDateString()}</span>
                </div>
                <b>{item.title}</b>
                {item.description && <p>{item.description}</p>}
                <div className="power-update-footer">
                  {item.canonical_url ? (
                    <a href={item.canonical_url} target="_blank" rel="noreferrer">
                      Open <ExternalLink size={13} />
                    </a>
                  ) : <span />}
                  <div className="power-action-row">
                    {sort === 'custom' && (
                      <>
                        <button className="secondary-button" onClick={() => moveItem(index, -1)} disabled={index === 0} aria-label="Move up"><ArrowUp size={15} /></button>
                        <button className="secondary-button" onClick={() => moveItem(index, 1)} disabled={index === items.length - 1} aria-label="Move down"><ArrowDown size={15} /></button>
                      </>
                    )}
                    <button className="secondary-button" onClick={() => removeItem(item.id)}>
                      <Trash2 size={15} /> Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
      );
  }
}
