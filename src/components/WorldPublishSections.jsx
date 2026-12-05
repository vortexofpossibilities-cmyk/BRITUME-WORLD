
import React, { useEffect, useState } from 'react';
import {
  ImagePlus,
  Video,
  ShoppingBag,
  Heart,
  MessageCircle,
  Send,
  Trash2,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  User,
  X,
  Coins,
  Lock
} from 'lucide-react';
import { supabase } from '../lib/supabase';

const BUCKETS = {
  sell: 'sell-media',
  create: 'create-media',
  reels: 'reel-media'
};

const styles = {
  page: {
    width: '100%',
    maxWidth: 850,
    margin: '0 auto',
    padding: '16px 12px 100px',
    color: 'var(--text-color, #252525)'
  },
  panel: {
    background: 'var(--card-bg, #f0f0f0)',
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
    boxShadow: '8px 8px 18px rgba(0,0,0,.09), -8px -8px 18px rgba(255,255,255,.85)'
  },
  input: {
    width: '100%',
    boxSizing: 'border-box',
    padding: 13,
    border: 'none',
    outline: 'none',
    borderRadius: 14,
    background: 'var(--input-bg, #ededed)',
    color: 'inherit',
    marginTop: 9,
    boxShadow: 'inset 4px 4px 8px rgba(0,0,0,.08), inset -4px -4px 8px rgba(255,255,255,.8)'
  },
  button: {
    border: 'none',
    borderRadius: 14,
    padding: '12px 16px',
    cursor: 'pointer',
    background: 'var(--button-bg, #e8e8e8)',
    color: 'inherit',
    fontWeight: 700,
    boxShadow: '5px 5px 12px rgba(0,0,0,.1), -5px -5px 12px rgba(255,255,255,.8)',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  primary: {
    background: '#2457e6',
    color: '#fff',
    boxShadow: '4px 5px 12px rgba(36,87,230,.25)'
  },
  muted: {
    opacity: 0.7,
    fontSize: 13
  },
  media: {
    width: '100%',
    maxHeight: 420,
    objectFit: 'cover',
    borderRadius: 16,
    marginTop: 12
  },
  coin: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    background: 'rgba(245,181,35,.13)',
    border: '1px solid rgba(245,181,35,.3)',
    marginBottom: 14
  }
};

function formatDate(value) {
  if (!value) return '';
  return new Date(value).toLocaleString();
}

function getExtension(file) {
  const parts = file.name.split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : 'file';
}

async function uploadFiles(files, bucket, userId) {
  const paths = [];

  for (const file of files) {
    const extension = getExtension(file);
    const path = `${userId}/${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type || undefined
      });

    if (error) throw error;
    paths.push(path);
  }

  return paths;
}

function publicFile(bucket, path) {
  if (!path) return '';
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

function AccountAccess({ user, onUserChange }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    try {
      if (mode === 'register') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
        });

        if (error) throw error;

        if (data.session) {
          onUserChange(data.session.user);
          setMessage('Account created successfully.');
        } else {
          setMessage('Account created. Check your email to confirm, then sign in.');
          setMode('login');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;
        onUserChange(data.user);
        setMessage('Signed in successfully.');
      }
    } catch (error) {
      setMessage(error.message || 'Unable to access your account.');
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <div style={styles.panel}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <User size={21} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong>Signed in</strong>
            <div style={styles.muted}>{user.email}</div>
          </div>
          <button
            style={styles.button}
            onClick={async () => {
              await supabase.auth.signOut();
              onUserChange(null);
            }}
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.panel}>
      <h3 style={{ marginTop: 0 }}>
        {mode === 'login' ? 'Sign in to BRITUME WORLD' : 'Create your account'}
      </h3>

      <form onSubmit={submit}>
        <input
          style={styles.input}
          type="email"
          placeholder="Email address"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />

        <input
          style={styles.input}
          type="password"
          placeholder="Password (at least 6 characters)"
          value={password}
          onChange={e => setPassword(e.target.value)}
          minLength={6}
          required
        />

        <button
          style={{ ...styles.button, ...styles.primary, width: '100%', marginTop: 14 }}
          disabled={busy}
          type="submit"
        >
          <LogIn size={17} />
          {busy ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Register'}
        </button>
      </form>

      <button
        style={{ ...styles.button, width: '100%', marginTop: 12 }}
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login');
          setMessage('');
        }}
      >
        {mode === 'login' ? 'Create a new account' : 'I already have an account'}
      </button>

      {message && <p style={styles.muted}>{message}</p>}
    </div>
  );
}

function CommentArea({ table, foreignKey, itemId, user }) {
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  async function loadComments() {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq(foreignKey, itemId)
      .order('created_at', { ascending: true });

    if (!error) setComments(data || []);
  }

  useEffect(() => {
    if (open) loadComments();
  }, [open, itemId]);

  async function sendComment(event) {
    event.preventDefault();

    if (!user) {
      setError('Sign in before commenting.');
      return;
    }

    if (!comment.trim()) return;

    setBusy(true);
    setError('');

    const { error } = await supabase.from(table).insert({
      [foreignKey]: itemId,
      user_id: user.id,
      content: comment.trim()
    });

    if (error) {
      setError(error.message);
    } else {
      setComment('');
      await loadComments();
    }

    setBusy(false);
  }

  return (
    <div style={{ marginTop: 12 }}>
      <button style={styles.button} onClick={() => setOpen(!open)}>
        <MessageCircle size={17} />
        {open ? 'Hide comments' : `Comments (${comments.length})`}
      </button>

      {open && (
        <div style={{ marginTop: 12 }}>
          {comments.map(item => (
            <div
              key={item.id}
              style={{
                padding: 10,
                borderRadius: 12,
                background: 'rgba(120,120,120,.07)',
                marginBottom: 8
              }}
            >
              <div>{item.content}</div>
              <div style={styles.muted}>{formatDate(item.created_at)}</div>
            </div>
          ))}

          <form onSubmit={sendComment} style={{ display: 'flex', gap: 8 }}>
            <input
              style={{ ...styles.input, marginTop: 0, flex: 1, minWidth: 0 }}
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Write a comment..."
            />
            <button style={{ ...styles.button, ...styles.primary }} disabled={busy}>
              <Send size={17} />
            </button>
          </form>

          {error && <p style={styles.muted}>{error}</p>}
        </div>
      )}
    </div>
  );
}

function LikeButton({ table, foreignKey, itemId, user }) {
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);

  async function loadLikes() {
    const { data, error } = await supabase
      .from(table)
      .select('id,user_id')
      .eq(foreignKey, itemId);

    if (!error) {
      setCount(data.length);
      setLiked(Boolean(user && data.some(row => row.user_id === user.id)));
    }
  }

  useEffect(() => {
    loadLikes();
  }, [table, itemId, user?.id]);

  async function toggle() {
    if (!user) {
      alert('Sign in before liking this post.');
      return;
    }

    if (busy) return;
    setBusy(true);

    if (liked) {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq(foreignKey, itemId)
        .eq('user_id', user.id);

      if (error) alert(error.message);
    } else {
      const { error } = await supabase.from(table).insert({
        [foreignKey]: itemId,
        user_id: user.id
      });

      if (error && error.code !== '23505') alert(error.message);
    }

    await loadLikes();
    setBusy(false);
  }

  return (
    <button style={styles.button} onClick={toggle} disabled={busy}>
      <Heart size={17} fill={liked ? '#e33b59' : 'none'} color={liked ? '#e33b59' : 'currentColor'} />
      {count}
    </button>
  );
}

function SellSection({ user }) {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [listingType, setListingType] = useState('product');
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function loadItems() {
    const { data, error } = await supabase
      .from('sell_listings')
      .select('*')
      .in('status', ['published', 'sold'])
      .order('created_at', { ascending: false });

    if (error) setMessage(error.message);
    else setItems(data || []);
  }

  useEffect(() => {
    loadItems();
  }, []);

  async function publish(event) {
    event.preventDefault();

    if (!user) {
      setMessage('Sign in before publishing a listing.');
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      const imagePaths = files.length
        ? await uploadFiles(files, BUCKETS.sell, user.id)
        : [];

      const { error } = await supabase.from('sell_listings').insert({
        seller_id: user.id,
        title: title.trim(),
        description: description.trim(),
        listing_type: listingType,
        category: category.trim() || 'General',
        price: Number(price),
        currency: 'BWP',
        image_paths: imagePaths,
        status: 'published'
      });

      if (error) throw error;

      setTitle('');
      setDescription('');
      setPrice('');
      setCategory('');
      setFiles([]);
      setMessage('Your listing has been published.');
      await loadItems();
    } catch (error) {
      setMessage(error.message || 'Could not publish listing.');
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(item) {
    if (!user || item.seller_id !== user.id) return;
    if (!window.confirm('Delete this listing?')) return;

    const { error } = await supabase
      .from('sell_listings')
      .delete()
      .eq('id', item.id)
      .eq('seller_id', user.id);

    if (error) setMessage(error.message);
    else loadItems();
  }

  return (
    <>
      <div style={styles.panel}>
        <h2 style={{ marginTop: 0 }}>Sell on BRITUME</h2>
        <p style={styles.muted}>List your products and services for others to discover.</p>

        <form onSubmit={publish}>
          <select
            style={styles.input}
            value={listingType}
            onChange={e => setListingType(e.target.value)}
          >
            <option value="product">Product</option>
            <option value="service">Service</option>
          </select>

          <input
            style={styles.input}
            placeholder="What are you selling?"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />

          <input
            style={styles.input}
            placeholder="Category"
            value={category}
            onChange={e => setCategory(e.target.value)}
          />

          <textarea
            style={{ ...styles.input, minHeight: 90, resize: 'vertical' }}
            placeholder="Describe your product or service..."
            value={description}
            onChange={e => setDescription(e.target.value)}
          />

          <input
            style={styles.input}
            type="number"
            min="0"
            step="0.01"
            placeholder="Price in BWP"
            value={price}
            onChange={e => setPrice(e.target.value)}
            required
          />

          <label style={{ display: 'block', marginTop: 14 }}>
            <ImagePlus size={18} /> Add product photos
            <input
              style={{ ...styles.input, boxShadow: 'none' }}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={e => setFiles(Array.from(e.target.files || []))}
            />
          </label>

          <button
            type="submit"
            style={{ ...styles.button, ...styles.primary, width: '100%', marginTop: 14 }}
            disabled={busy}
          >
            <ShoppingBag size={18} />
            {busy ? 'Publishing...' : 'Publish listing'}
          </button>
        </form>

        {message && <p style={styles.muted}>{message}</p>}
      </div>

      <div style={styles.panel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Marketplace listings</h3>
          <button style={styles.button} onClick={loadItems}><RefreshCw size={17} /></button>
        </div>

        {items.length === 0 && <p style={styles.muted}>No listings yet. Be the first to sell.</p>}

        {items.map(item => (
          <div key={item.id} style={{ padding: '14px 0', borderTop: '1px solid rgba(120,120,120,.15)' }}>
            <strong>{item.title}</strong>
            <div style={styles.muted}>{item.category} · {item.listing_type}</div>
            <h3 style={{ margin: '8px 0' }}>{item.currency || 'BWP'} {Number(item.price).toFixed(2)}</h3>
            <p>{item.description}</p>

            {item.image_paths?.map(path => (
              <img key={path} src={publicFile(BUCKETS.sell, path)} alt={item.title} style={styles.media} />
            ))}

            <div style={styles.muted}>{formatDate(item.created_at)}</div>

            {user?.id === item.seller_id && (
              <button style={styles.button} onClick={() => removeItem(item)}>
                <Trash2 size={16} /> Delete listing
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function CreateSection({ user }) {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [coinBalance, setCoinBalance] = useState(null);
  const [coinLoading, setCoinLoading] = useState(false);

  async function loadBalance() {
    if (!user) {
      setCoinBalance(null);
      return;
    }

    setCoinLoading(true);

    try {
      const { data, error } = await supabase.rpc('get_my_coin_balance');

      if (error) throw error;
      setCoinBalance(Number(data));
    } catch (error) {
      setCoinBalance(null);
      setMessage(error.message || 'Could not load your B Coin balance.');
    } finally {
      setCoinLoading(false);
    }
  }

  async function loadPosts() {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) setMessage(error.message);
    else setPosts(data || []);
  }

  useEffect(() => {
    loadPosts();
  }, []);

  useEffect(() => {
    loadBalance();
  }, [user?.id]);

  useEffect(() => {
    const refresh = () => loadBalance();

    window.addEventListener('britume-coins-updated', refresh);
    return () => window.removeEventListener('britume-coins-updated', refresh);
  }, [user?.id]);

  const hasVideo = files.some(file => file.type.startsWith('video/'));
  const hasImage = files.some(file => file.type.startsWith('image/'));

  let postType = 'text';
  if (hasVideo && hasImage) postType = 'mixed';
  else if (hasVideo) postType = 'video';
  else if (hasImage) postType = 'photo';

  const cost = postType === 'text' ? 1 : postType === 'photo' ? 4 : 7;
  const canCreate = Boolean(user && coinBalance !== null && coinBalance >= 10);

  async function publish(event) {
    event.preventDefault();

    if (!user) {
      setMessage('Sign in before creating a post.');
      return;
    }

    if (coinBalance === null) {
      setMessage('Your B Coin balance is not available yet. Try refreshing.');
      return;
    }

    if (coinBalance < 10) {
      setMessage('You need at least 10 B Coins to access Create.');
      return;
    }

    if (!content.trim() && files.length === 0) {
      setMessage('Write something or add media first.');
      return;
    }

    if (files.some(file => !file.type.startsWith('image/') && !file.type.startsWith('video/'))) {
      setMessage('Only image and video files are supported.');
      return;
    }

    if (coinBalance < cost) {
      setMessage(`You need ${cost} B Coins to publish this post.`);
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      const paths = files.length
        ? await uploadFiles(files, BUCKETS.create, user.id)
        : [];

      const { data, error } = await supabase.rpc('publish_member_post', {
        p_content: content.trim(),
        p_post_type: postType,
        p_media_paths: paths
      });

      if (error) throw error;

      setContent('');
      setFiles([]);
      setMessage(`Your post has been published. ${cost} B Coins used.`);
      await Promise.all([loadPosts(), loadBalance()]);

      window.dispatchEvent(new Event('britume-coins-updated'));
    } catch (error) {
      setMessage(error.message || 'Could not publish post.');
    } finally {
      setBusy(false);
    }
  }

  async function removePost(post) {
    if (!user || post.author_id !== user.id) return;
    if (!window.confirm('Delete this post?')) return;

    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', post.id)
      .eq('author_id', user.id);

    if (error) setMessage(error.message);
    else loadPosts();
  }

  return (
    <>
      <div style={styles.panel}>
        <h2 style={{ marginTop: 0 }}>Create something</h2>
        <p style={styles.muted}>Share updates, photos and videos with the BRITUME WORLD community.</p>

        <div style={styles.coin}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Coins size={25} color="#d99a00" />
            <div>
              <strong>Your B Coins</strong>
              <div style={styles.muted}>
                {coinLoading ? 'Updating balance...' : coinBalance === null ? 'Balance unavailable' : `${coinBalance} B Coins`}
              </div>
            </div>
          </div>
          <button type="button" style={styles.button} onClick={loadBalance} disabled={coinLoading}>
            <RefreshCw size={16} />
          </button>
        </div>

        {!user && (
          <p style={styles.muted}>Sign in to see your balance and create posts.</p>
        )}

        {user && coinBalance !== null && coinBalance < 10 && (
          <div style={{ padding: 12, borderRadius: 14, background: 'rgba(220,70,70,.09)', marginBottom: 14 }}>
            <strong><Lock size={16} /> Create is locked</strong>
            <p style={styles.muted}>You need at least 10 B Coins to access the Create feature.</p>
          </div>
        )}

        <div style={{ marginBottom: 14, padding: 12, borderRadius: 14, background: 'rgba(120,120,120,.07)' }}>
          <strong>Publishing costs</strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 8, fontSize: 13 }}>
            <span>Text: 1 coin</span>
            <span>Photo: 4 coins</span>
            <span>Video: 7 coins</span>
          </div>
        </div>

        <form onSubmit={publish}>
          <textarea
            style={{ ...styles.input, minHeight: 110, resize: 'vertical' }}
            placeholder="What would you like to share?"
            value={content}
            onChange={e => setContent(e.target.value)}
            disabled={!canCreate || busy}
          />

          <label style={{ display: 'block', marginTop: 14 }}>
            <ImagePlus size={18} /> Add photos or videos
            <input
              style={{ ...styles.input, boxShadow: 'none' }}
              type="file"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
              multiple
              disabled={!canCreate || busy}
              onChange={e => setFiles(Array.from(e.target.files || []))}
            />
          </label>

          {files.length > 0 && (
            <p style={styles.muted}>
              {files.length} file(s) selected · Publishing cost: {cost} B Coins
            </p>
          )}

          <button
            type="submit"
            style={{ ...styles.button, ...styles.primary, width: '100%', marginTop: 14, opacity: canCreate ? 1 : 0.55 }}
            disabled={busy || !canCreate}
          >
            <Plus size={18} />
            {busy ? 'Publishing...' : `Publish · ${cost} B Coin${cost === 1 ? '' : 's'}`}
          </button>
        </form>

        {message && <p style={styles.muted}>{message}</p>}
      </div>

      <div style={styles.panel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Community posts</h3>
          <button style={styles.button} onClick={loadPosts}><RefreshCw size={17} /></button>
        </div>

        {posts.length === 0 && <p style={styles.muted}>No posts yet.</p>}

        {posts.map(post => (
          <div key={post.id} style={{ padding: '14px 0', borderTop: '1px solid rgba(120,120,120,.15)' }}>
            <p style={{ whiteSpace: 'pre-wrap' }}>{post.content}</p>

            {post.media_paths?.map(path => {
              const url = publicFile(BUCKETS.create, path);
              const video = /\.(mp4|webm|mov)$/i.test(path);

              return video
                ? <video key={path} src={url} controls style={styles.media} />
                : <img key={path} src={url} alt="Community post" style={styles.media} />;
            })}

            <div style={styles.muted}>{formatDate(post.created_at)}</div>

            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <LikeButton table="post_likes" foreignKey="post_id" itemId={post.id} user={user} />
            </div>

            <CommentArea table="post_comments" foreignKey="post_id" itemId={post.id} user={user} />

            {user?.id === post.author_id && (
              <button style={{ ...styles.button, marginTop: 10 }} onClick={() => removePost(post)}>
                <Trash2 size={16} /> Delete post
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

function ReelsSection({ user }) {
  const [reels, setReels] = useState([]);
  const [caption, setCaption] = useState('');
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function loadReels() {
    const { data, error } = await supabase
      .from('reels')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (error) setMessage(error.message);
    else setReels(data || []);
  }

  useEffect(() => {
    loadReels();
  }, []);

  async function publish(event) {
    event.preventDefault();

    if (!user) {
      setMessage('Sign in before publishing a Reel.');
      return;
    }

    if (!file) {
      setMessage('Choose a video first.');
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      const paths = await uploadFiles([file], BUCKETS.reels, user.id);

      const { error } = await supabase.from('reels').insert({
        creator_id: user.id,
        caption: caption.trim(),
        video_path: paths[0],
        status: 'published'
      });

      if (error) throw error;

      setCaption('');
      setFile(null);
      setMessage('Your Reel has been published.');
      await loadReels();
    } catch (error) {
      setMessage(error.message || 'Could not publish Reel.');
    } finally {
      setBusy(false);
    }
  }

  async function removeReel(reel) {
    if (!user || reel.creator_id !== user.id) return;
    if (!window.confirm('Delete this Reel?')) return;

    const { error } = await supabase
      .from('reels')
      .delete()
      .eq('id', reel.id)
      .eq('creator_id', user.id);

    if (error) setMessage(error.message);
    else loadReels();
  }

  return (
    <>
      <div style={styles.panel}>
        <h2 style={{ marginTop: 0 }}>Create a Reel</h2>
        <p style={styles.muted}>Upload a video to share with the community.</p>

        <form onSubmit={publish}>
          <textarea
            style={{ ...styles.input, minHeight: 75 }}
            placeholder="Write a caption..."
            value={caption}
            onChange={e => setCaption(e.target.value)}
          />

          <label style={{ display: 'block', marginTop: 14 }}>
            <Video size={18} /> Choose your video
            <input
              style={{ ...styles.input, boxShadow: 'none' }}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              onChange={e => setFile(e.target.files?.[0] || null)}
            />
          </label>

          {file && <p style={styles.muted}>{file.name}</p>}

          <button
            type="submit"
            style={{ ...styles.button, ...styles.primary, width: '100%', marginTop: 14 }}
            disabled={busy}
          >
            <Video size={18} />
            {busy ? 'Uploading...' : 'Publish Reel'}
          </button>
        </form>

        {message && <p style={styles.muted}>{message}</p>}
      </div>

      <div style={styles.panel}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3>Latest Reels</h3>
          <button style={styles.button} onClick={loadReels}><RefreshCw size={17} /></button>
        </div>

        {reels.length === 0 && <p style={styles.muted}>No Reels yet. Upload the first one.</p>}

        {reels.map(reel => (
          <div key={reel.id} style={{ padding: '14px 0', borderTop: '1px solid rgba(120,120,120,.15)' }}>
            <video
              src={publicFile(BUCKETS.reels, reel.video_path)}
              controls
              playsInline
              preload="metadata"
              style={{ ...styles.media, maxHeight: 550, background: '#111' }}
            />

            <p>{reel.caption}</p>
            <div style={styles.muted}>{formatDate(reel.created_at)}</div>

            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <LikeButton table="reel_likes" foreignKey="reel_id" itemId={reel.id} user={user} />
            </div>

            <CommentArea table="reel_comments" foreignKey="reel_id" itemId={reel.id} user={user} />

            {user?.id === reel.creator_id && (
              <button style={{ ...styles.button, marginTop: 10 }} onClick={() => removeReel(reel)}>
                <Trash2 size={16} /> Delete Reel
              </button>
            )}
          </div>
        ))}
      </div>
    </>
  );
}

export default function WorldPublishSections({ section = 'sell' }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setUser(data.session?.user || null);
        setChecking(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const titles = {
    sell: 'Marketplace',
    create: 'Create',
    reels: 'Reels'
  };

  if (checking) {
    return <div style={styles.page}>Connecting to BRITUME WORLD...</div>;
  }

  return (
    <main style={styles.page}>
      <header style={{ marginBottom: 18 }}>
        <h1 style={{ margin: '0 0 6px' }}>{titles[section] || 'BRITUME WORLD'}</h1>
        <p style={styles.muted}>Share, discover and connect with the BRITUME WORLD community.</p>
      </header>

      <AccountAccess user={user} onUserChange={setUser} />

      {section === 'sell' && <SellSection user={user} />}
      {section === 'create' && <CreateSection user={user} />}
      {section === 'reels' && <ReelsSection user={user} />}
    </main>
  );
}
