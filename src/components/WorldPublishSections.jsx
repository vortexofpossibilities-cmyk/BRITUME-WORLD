import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  ShoppingBag, Clapperboard, PlusSquare, Upload,
  Heart, MessageCircle, RefreshCw, LogOut, Image as ImageIcon
} from 'lucide-react';

const panel = {
  background: '#fff',
  borderRadius: 18,
  padding: 18,
  marginBottom: 16,
  boxShadow: '0 8px 25px rgba(38,54,92,.07)',
  border: '1px solid #e8edf5'
};

const field = {
  width: '100%',
  padding: 12,
  borderRadius: 11,
  border: '1px solid #e5eaf3',
  background: '#fafbfe',
  marginBottom: 10,
  font: 'inherit',
  color: '#26334a'
};

const primary = {
  border: 0,
  borderRadius: 11,
  padding: '11px 17px',
  color: '#fff',
  background: 'linear-gradient(115deg,#5c78e8,#765bd8)',
  fontWeight: 700,
  cursor: 'pointer'
};

function publicFile(bucket, path) {
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

async function uploadFile(bucket, file) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Please sign in first.');

  const extension = file.name.split('.').pop() || 'file';
  const path = `${user.id}/${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    upsert: false,
    contentType: file.type
  });

  if (error) throw error;
  return path;
}

function AccountAccess({ onSignedIn }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const submit = async e => {
    e.preventDefault();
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
          onSignedIn(data.session.user);
        } else {
          setMessage('Registration submitted. Check your email to confirm your account, then sign in.');
          setMode('login');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (error) throw error;
        onSignedIn(data.user);
      }
    } catch (error) {
      setMessage(error.message || 'Account request failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section style={panel}>
      <h3 style={{ marginTop: 0, color: '#293650' }}>
        {mode === 'login' ? 'Sign in to BRITUME WORLD' : 'Create your account'}
      </h3>
      <p style={{ color: '#8792a6', fontSize: 12 }}>
        Sign in or register to publish listings, videos and posts.
      </p>
      <form onSubmit={submit}>
        <input
          style={field}
          type="email"
          required
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Email address"
        />
        <input
          style={field}
          type="password"
          required
          minLength={6}
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Password (at least 6 characters)"
        />
        <button style={primary} disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Register'}
        </button>
      </form>
      <p style={{ color: '#c05b5b', fontSize: 12 }}>{message}</p>
      <button
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login');
          setMessage('');
        }}
        style={{
          border: 0, background: 'transparent', color: '#5c70d4',
          padding: '10px 0', fontWeight: 700
        }}
      >
        {mode === 'login' ? 'Create a new account' : 'Already registered? Sign in'}
      </button>
    </section>
  );
}

export default function WorldPublishSections({ section }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [items, setItems] = useState([]);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [listingType, setListingType] = useState('product');
  const [sellImage, setSellImage] = useState(null);

  const [caption, setCaption] = useState('');
  const [video, setVideo] = useState(null);

  const [postText, setPostText] = useState('');
  const [postFiles, setPostFiles] = useState([]);

  const loadAccount = async () => {
    const { data } = await supabase.auth.getSession();
    setUser(data.session?.user || null);
    setChecking(false);
  };

  useEffect(() => {
    loadAccount();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user || null)
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  const loadItems = async () => {
    setBusy(true);
    setMessage('');

    try {
      let result;

      if (section === 'sell') {
        result = await supabase
          .from('sell_listings')
          .select('*')
          .in('status', ['published', 'sold'])
          .order('created_at', { ascending: false });
      } else if (section === 'reels') {
        result = await supabase
          .from('reels')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false });
      } else {
        result = await supabase
          .from('posts')
          .select('*')
          .eq('status', 'published')
          .order('created_at', { ascending: false });
      }

      if (result.error) throw result.error;
      setItems(result.data || []);
    } catch (error) {
      setMessage(error.message || 'Could not load content.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [section]);

  const publishListing = async e => {
    e.preventDefault();
    if (!user) return;

    setBusy(true);
    setMessage('');

    try {
      let imagePaths = [];

      if (sellImage) {
        const path = await uploadFile('sell-media', sellImage);
        imagePaths.push(path);
      }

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
      setSellImage(null);
      setMessage('Your listing has been published.');
      await loadItems();
    } catch (error) {
      setMessage(error.message || 'Could not publish listing.');
    } finally {
      setBusy(false);
    }
  };

  const publishReel = async e => {
    e.preventDefault();
    if (!user || !video) return;

    setBusy(true);
    setMessage('');

    try {
      const path = await uploadFile('reel-media', video);

      const { error } = await supabase.from('reels').insert({
        creator_id: user.id,
        caption: caption.trim(),
        video_path: path,
        status: 'published'
      });

      if (error) throw error;

      setCaption('');
      setVideo(null);
      setMessage('Your Reel has been published.');
      await loadItems();
    } catch (error) {
      setMessage(error.message || 'Could not publish Reel.');
    } finally {
      setBusy(false);
    }
  };

  const publishPost = async e => {
    e.preventDefault();
    if (!user) return;

    if (!postText.trim() && postFiles.length === 0) {
      setMessage('Write something or select a photo or video.');
      return;
    }

    setBusy(true);
    setMessage('');

    try {
      const paths = [];

      for (const file of postFiles) {
        paths.push(await uploadFile('create-media', file));
      }

      const hasVideo = postFiles.some(file => file.type.startsWith('video/'));
      const hasImage = postFiles.some(file => file.type.startsWith('image/'));

      let postType = 'text';
      if (hasVideo && hasImage) postType = 'mixed';
      else if (hasVideo) postType = 'video';
      else if (hasImage) postType = 'photo';

      const { error } = await supabase.from('posts').insert({
        author_id: user.id,
        content: postText.trim(),
        post_type: postType,
        media_paths: paths,
        status: 'published'
      });

      if (error) throw error;

      setPostText('');
      setPostFiles([]);
      setMessage('Your post has been published.');
      await loadItems();
    } catch (error) {
      setMessage(error.message || 'Could not publish post.');
    } finally {
      setBusy(false);
    }
  };

  const deleteOwnItem = async (table, id, ownerColumn) => {
    if (!window.confirm('Delete this item?')) return;

    try {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', id)
        .eq(ownerColumn, user.id);

      if (error) throw error;
      setMessage('Item deleted.');
      await loadItems();
    } catch (error) {
      setMessage(error.message || 'Could not delete item.');
    }
  };

  const toggleLike = async (table, column, itemId) => {
    if (!user) {
      setMessage('Sign in to like content.');
      return;
    }

    try {
      const { data, error } = await supabase
        .from(table)
        .select('id')
        .eq(column, itemId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const { error: removeError } = await supabase
          .from(table)
          .delete()
          .eq('id', data.id);
        if (removeError) throw removeError;
      } else {
        const { error: addError } = await supabase
          .from(table)
          .insert({ [column]: itemId, user_id: user.id });
        if (addError) throw addError;
      }

      setMessage('Like updated.');
    } catch (error) {
      setMessage(error.message || 'Could not update like.');
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) setMessage(error.message);
    else setMessage('Signed out.');
  };

  if (checking) {
    return <section style={panel}>Checking your account…</section>;
  }

  const heading = section === 'sell'
    ? 'BRITUME Marketplace'
    : section === 'reels'
      ? 'BRITUME Reels'
      : 'Create on BRITUME';

  const Icon = section === 'sell'
    ? ShoppingBag
    : section === 'reels'
      ? Clapperboard
      : PlusSquare;

  return (
    <div>
      <section style={{ ...panel, display: 'flex', alignItems: 'center', gap: 12 }}>
        <Icon size={27} color="#6477d7" />
        <div style={{ flex: 1 }}>
          <h2 style={{ margin: 0, color: '#293650', fontSize: 20 }}>{heading}</h2>
          <p style={{ margin: '5px 0 0', color: '#8792a6', fontSize: 12 }}>
            {section === 'sell'
              ? 'Discover products and services from the community.'
              : section === 'reels'
                ? 'Watch and publish short videos.'
                : 'Share updates, photos and videos.'}
          </p>
        </div>
        <button onClick={loadItems} title="Refresh" style={{ border: 0, background: '#f1f3fc', borderRadius: 10, padding: 10 }}>
          <RefreshCw size={18} />
        </button>
      </section>

      {user ? (
        <section style={{ ...panel, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <b style={{ fontSize: 12, color: '#34415a' }}>Signed in</b>
            <div style={{ fontSize: 11, color: '#8792a6', overflowWrap: 'anywhere' }}>{user.email}</div>
          </div>
          <button onClick={signOut} style={{ ...primary, background: '#eef1fb', color: '#5368c9' }}>
            <LogOut size={15} /> Sign out
          </button>
        </section>
      ) : (
        <AccountAccess onSignedIn={setUser} />
      )}

      {user && section === 'sell' && (
        <section style={panel}>
          <h3 style={{ marginTop: 0 }}>Publish a listing</h3>
          <form onSubmit={publishListing}>
            <input style={field} required value={title} onChange={e => setTitle(e.target.value)} placeholder="Product or service name" />
            <textarea style={{ ...field, minHeight: 85 }} value={description} onChange={e => setDescription(e.target.value)} placeholder="Describe your listing" />
            <select style={field} value={listingType} onChange={e => setListingType(e.target.value)}>
              <option value="product">Product</option>
              <option value="service">Service</option>
            </select>
            <input style={field} value={category} onChange={e => setCategory(e.target.value)} placeholder="Category" />
            <input style={field} type="number" min="0" step="0.01" required value={price} onChange={e => setPrice(e.target.value)} placeholder="Price in BWP" />
            <label style={{ display: 'block', fontSize: 12, marginBottom: 10, color: '#71809b' }}>Listing photo (optional)</label>
            <input style={field} type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setSellImage(e.target.files?.[0] || null)} />
            <button style={primary} disabled={busy}> {busy ? 'Publishing…' : 'Publish listing'} </button>
          </form>
        </section>
      )}

      {user && section === 'reels' && (
        <section style={panel}>
          <h3 style={{ marginTop: 0 }}>Publish a Reel</h3>
          <form onSubmit={publishReel}>
            <textarea style={{ ...field, minHeight: 70 }} value={caption} onChange={e => setCaption(e.target.value)} placeholder="Write a caption…" />
            <input style={field} type="file" required accept="video/mp4,video/webm,video/quicktime" onChange={e => setVideo(e.target.files?.[0] || null)} />
            <button style={primary} disabled={busy || !video}>{busy ? 'Uploading…' : 'Upload Reel'}</button>
            <p style={{ color: '#929db0', fontSize: 10 }}>Maximum video size: 100 MB.</p>
          </form>
        </section>
      )}

      {user && section === 'create' && (
        <section style={panel}>
          <h3 style={{ marginTop: 0 }}>Create a post</h3>
          <form onSubmit={publishPost}>
            <textarea style={{ ...field, minHeight: 100 }} value={postText} onChange={e => setPostText(e.target.value)} placeholder="What's happening?" />
            <label style={{ display: 'block', fontSize: 12, marginBottom: 8, color: '#71809b' }}>
              <ImageIcon size={15} /> Add photos or videos
            </label>
            <input
              style={field}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
              onChange={e => setPostFiles(Array.from(e.target.files || []))}
            />
            <button style={primary} disabled={busy}>{busy ? 'Publishing…' : 'Publish post'}</button>
          </form>
        </section>
      )}

      {message && (
        <div style={{ ...panel, color: '#5368c9', fontSize: 12 }}>
          {message}
        </div>
      )}

      <h3 style={{ color: '#34415a', margin: '24px 0 13px' }}>
        {section === 'sell' ? 'Marketplace listings' : section === 'reels' ? 'Latest Reels' : 'Community posts'}
      </h3>

      {busy && <p style={{ color: '#8792a6', fontSize: 12 }}>Loading…</p>}

      {!busy && items.length === 0 && (
        <section style={panel}>
          <p style={{ color: '#8792a6', fontSize: 12, textAlign: 'center' }}>
            Nothing published here yet. Be the first to share something.
          </p>
        </section>
      )}

      {items.map(item => {
        const own = user && (
          item.seller_id === user.id ||
          item.creator_id === user.id ||
          item.author_id === user.id
        );

        return (
          <article key={item.id} style={panel}>
            {section === 'sell' && (
              <>
                {item.image_paths?.[0] && (
                  <img
                    src={publicFile('sell-media', item.image_paths[0])}
                    alt={item.title}
                    style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 13 }}
                  />
                )}
                <h3 style={{ color: '#293650' }}>{item.title}</h3>
                <p style={{ color: '#78849a', fontSize: 12 }}>{item.description}</p>
                <b style={{ color: '#536bd1' }}>{item.currency || 'BWP'} {Number(item.price).toFixed(2)}</b>
                <p style={{ color: '#929db0', fontSize: 10 }}>{item.category} · {item.listing_type} · {item.status}</p>
                {own && (
                  <button onClick={() => deleteOwnItem('sell_listings', item.id, 'seller_id')} style={{ ...primary, background: '#f5eeee', color: '#a44b4b' }}>
                    Delete listing
                  </button>
                )}
              </>
            )}

            {section === 'reels' && (
              <>
                <video
                  src={publicFile('reel-media', item.video_path)}
                  controls
                  playsInline
                  preload="metadata"
                  style={{ width: '100%', maxHeight: 460, borderRadius: 13, background: '#111' }}
                />
                <p style={{ color: '#34415a', fontSize: 13 }}>{item.caption}</p>
                <button onClick={() => toggleLike('reel_likes', 'reel_id', item.id)} style={{ ...primary, background: '#f1f3fc', color: '#596fd3' }}>
                  <Heart size={15} /> Like
                </button>
                {own && (
                  <button onClick={() => deleteOwnItem('reels', item.id, 'creator_id')} style={{ ...primary, marginLeft: 8, background: '#f5eeee', color: '#a44b4b' }}>
                    Delete
                  </button>
                )}
              </>
            )}

            {section === 'create' && (
              <>
                <p style={{ color: '#34415a', fontSize: 13, whiteSpace: 'pre-wrap' }}>{item.content}</p>
                {(item.media_paths || []).map(path => {
                  const url = publicFile('create-media', path);
                  const isVideo = /\.(mp4|webm|mov)$/i.test(path);
                  return isVideo ? (
                    <video key={path} src={url} controls playsInline style={{ width: '100%', borderRadius: 12, marginTop: 8 }} />
                  ) : (
                    <img key={path} src={url} alt="Post attachment" style={{ width: '100%', borderRadius: 12, marginTop: 8 }} />
                  );
                })}
                <button onClick={() => toggleLike('post_likes', 'post_id', item.id)} style={{ ...primary, background: '#f1f3fc', color: '#596fd3' }}>
                  <Heart size={15} /> Like
                </button>
                {own && (
                  <button onClick={() => deleteOwnItem('posts', item.id, 'author_id')} style={{ ...primary, marginLeft: 8, background: '#f5eeee', color: '#a44b4b' }}>
                    Delete
                  </button>
                )}
              </>
            )}
          </article>
        );
      })}
    </div>
  );
}
