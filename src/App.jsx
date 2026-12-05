
import React, { useEffect, useState } from 'react';
import {
  Search, Mic, UserCircle, MessageCircle, ShoppingBag, PlusSquare,
  Clapperboard, Globe2, LockKeyhole, CloudSun, Zap, Home, Compass,
  Bookmark, Settings, ShieldCheck, ArrowLeft, X, Send, Image, Video,
  MapPin, ChevronRight, Download, History, RefreshCw, Phone, Mail,
  CalendarDays, AlertTriangle, Clock, CheckCircle, Info, Sun, Moon, Bell, BookOpen, Trash2
} from 'lucide-react';

import worldImage from './assets/world-globe.jpg';
import ChatInterface from './components/ChatInterface';
import WorldPublishSections from './components/WorldPublishSections';
import PrivateWorkspace from './components/PrivateWorkspace';
import CoinBalance from './components/CoinBalance';
import { supabase } from './lib/supabase';

const shortcuts = [
  { id: 'chat', label: 'Chat', icon: MessageCircle, detail: 'Connect and communicate with people.' },
  { id: 'sell', label: 'Marketplace', icon: ShoppingBag, detail: 'Discover products and services.' },
  { id: 'notifications', label: 'Diary', icon: BookOpen, detail: 'Your private personal diary.' },
  { id: 'private', label: 'Private', icon: LockKeyhole, detail: 'Owner and employee workspace.' }
];

function IconTile({ children }) {
  return <span className="icon-tile">{children}</span>;
}

function Header({ onProfile }) {
  return (
    <header className="topbar">
      <a
        className="brand"
        href="#home"
        onClick={e => {
          e.preventDefault();
          window.dispatchEvent(new Event('britume-home'));
        }}
      >
        <span className="brand-mark">B</span>
        <span className="brand-copy">
          <strong>BRITUME WORLD</strong>
          <small>Brilliance of Possibilities</small>
        </span>
      </a>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          marginLeft: 'auto'
        }}
      >
        <CoinBalance />

        <button
          className="profile-button"
          onClick={onProfile}
          aria-label="Open profile"
        >
          <UserCircle size={25} />
        </button>
      </div>
    </header>
  );
}

function weatherDescription(code) {
  if (code === 0) return 'Clear sky';
  if ([1, 2, 3].includes(code)) return 'Partly cloudy';
  if ([45, 48].includes(code)) return 'Fog';
  if ([51, 53, 55].includes(code)) return 'Drizzle';
  if ([61, 63, 65, 80, 81, 82].includes(code)) return 'Rain';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow';
  if ([95, 96, 99].includes(code)) return 'Thunderstorm';
  return 'Weather conditions';
}

function WeatherDetails({ data }) {
  if (!data) return null;

  return (
    <div className="weather-result">
      <div className="weather-current">
        <div>
          <span className="eyebrow">CURRENT WEATHER</span>
          <h2>{Math.round(data.current.temperature_2m)}°C</h2>
          <b>{weatherDescription(data.current.weather_code)}</b>
          <p>
            {data.place}
            {data.admin ? `, ${data.admin}` : ''}, {data.country}
          </p>
          <small>
            Feels like {Math.round(data.current.apparent_temperature)}°C
          </small>
        </div>
        <CloudSun size={58} />
      </div>

      <div className="weather-stats">
        <div>
          <small>Humidity</small>
          <b>{data.current.relative_humidity_2m}%</b>
        </div>
        <div>
          <small>Wind</small>
          <b>{data.current.wind_speed_10m} km/h</b>
        </div>
        <div>
          <small>Rain</small>
          <b>{data.current.precipitation} mm</b>
        </div>
      </div>

      <h3 className="section-title compact-title">7-day forecast</h3>

      <div className="forecast-list">
        {data.daily.time.map((day, i) => (
          <div className="forecast-day" key={day}>
            <b>
              {i === 0
                ? 'Today'
                : new Intl.DateTimeFormat('en', {
                    weekday: 'short'
                  }).format(new Date(day + 'T12:00:00'))}
            </b>

            <span>{weatherDescription(data.daily.weather_code[i])}</span>

            <small>
              {data.daily.precipitation_probability_max?.[i] ?? '—'}% rain
            </small>

            <strong>
              {Math.round(data.daily.temperature_2m_max[i])}° /
              {' '}
              {Math.round(data.daily.temperature_2m_min[i])}°C
            </strong>
          </div>
        ))}
      </div>

      <p className="muted">Weather data by Open-Meteo.</p>
    </div>
  );
}

function PowerInfo({ icon: Icon, title, description }) {
  return (
    <article className="power-info-row">
      <span className="power-icon">
        <Icon size={19} />
      </span>
      <div>
        <b>{title}</b>
        <p>{description}</p>
      </div>
    </article>
  );
}

export default function App() {
  const [page, setPage] = useState('home');

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('britume-theme') || 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;

    try {
      localStorage.setItem('britume-theme', theme);
    } catch {
      // Theme remains active for this session if storage is unavailable.
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(current => current === 'light' ? 'dark' : 'light');
  };

  const [query, setQuery] = useState('');
  const [browserUrl, setBrowserUrl] = useState('');
  const [notice, setNotice] = useState('');
  const [diaryText, setDiaryText] = useState('');
  const [diaryEntries, setDiaryEntries] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('britume-diary-entries') || '[]');
    } catch {
      return [];
    }
  });
  const [memberUpdates, setMemberUpdates] = useState([]);
  const [memberUpdatesLoading, setMemberUpdatesLoading] = useState(true);
  const [memberUpdatesError, setMemberUpdatesError] = useState('');

  const [savedItems, setSavedItems] = useState([]);
  const [savedItemsLoading, setSavedItemsLoading] = useState(false);

  const [profileLocked, setProfileLocked] = useState(false);
  const [pin, setPin] = useState('');

  const [weatherLocation, setWeatherLocation] = useState('');

  const [savedWeatherLocation, setSavedWeatherLocation] = useState(() => {
    try {
      return localStorage.getItem('britume-weather-area') || '';
    } catch {
      return '';
    }
  });

  const [weatherData, setWeatherData] = useState(null);
  const [homeWeatherData, setHomeWeatherData] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const [powerCountry, setPowerCountry] = useState('Botswana');
  const [powerArea, setPowerArea] = useState('');

  const [savedPowerLocation, setSavedPowerLocation] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('britume-power-location') || 'null'
      );
    } catch {
      return null;
    }
  });

  const [powerLastChecked, setPowerLastChecked] = useState(null);
  const [powerRefreshing, setPowerRefreshing] = useState(false);
  const [powerUpdates, setPowerUpdates] = useState([]);
  const [powerFeedUpdatedAt, setPowerFeedUpdatedAt] = useState(null);

  const pageInfo = shortcuts.find(item => item.id === page);

  const show = id => {
    setPage(id);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const loadMemberUpdates = async () => {
    setMemberUpdatesLoading(true);
    setMemberUpdatesError('');

    try {
      const { data, error } = await supabase
        .from('posts')
        .select('id, author_id, content, post_type, media_paths, created_at')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(30);

      if (error) throw error;
      setMemberUpdates(data || []);
    } catch (error) {
      setMemberUpdatesError(error.message || 'Could not load member updates.');
      setMemberUpdates([]);
    } finally {
      setMemberUpdatesLoading(false);
    }
  };

  useEffect(() => {
    loadMemberUpdates();
  }, []);

  useEffect(() => {
    const goHome = () => show('home');

    window.addEventListener('britume-home', goHome);

    return () => {
      window.removeEventListener('britume-home', goHome);
    };
  }, []);

  const doSearch = (value = query) => {
    const q = value.trim();

    if (!q) return;

    setQuery(q);

    window.open(
      'https://www.google.com/search?q=' + encodeURIComponent(q),
      '_blank',
      'noopener,noreferrer'
    );
  };

  const openSite = () => {
    let value = browserUrl.trim();

    if (!value) return;

    if (!/^https?:\/\//i.test(value)) {
      value = /^[\w.-]+\.[a-z]{2,}/i.test(value)
        ? 'https://' + value
        : 'https://www.google.com/search?q=' + encodeURIComponent(value);
    }

    window.open(value, '_blank', 'noopener,noreferrer');
  };

  // Load saved items belonging to the signed-in account.
  const loadSavedItems = async () => {
    setSavedItemsLoading(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const user = authData?.user;

      if (!user) {
        setSavedItems([]);
        setNotice('Sign in to view your saved items.');
        return;
      }

      const { data, error } = await supabase
        .from('saved_items')
        .select('*')
        .eq('user_id', user.id)
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true });

      if (error) throw error;

      setSavedItems(data || []);
    } catch (error) {
      setNotice(error.message || 'Could not load saved items.');
    } finally {
      setSavedItemsLoading(false);
    }
  };

  // Save the website currently entered in the Browser.
  const saveCurrentWebsite = async () => {
    let value = browserUrl.trim();

    if (!value) {
      setNotice('Enter a website first.');
      return;
    }

    if (!/^https?:\/\//i.test(value)) {
      value = /^[\w.-]+\.[a-z]{2,}/i.test(value)
        ? 'https://' + value
        : 'https://www.google.com/search?q=' + encodeURIComponent(value);
    }

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const user = authData?.user;

      if (!user) {
        setNotice('Sign in before saving websites.');
        return;
      }

      const { data: existing, error: findError } = await supabase
        .from('saved_items')
        .select('id')
        .eq('user_id', user.id)
        .eq('content_type', 'web_page')
        .eq('canonical_url', value)
        .maybeSingle();

      if (findError) throw findError;

      if (existing) {
        setNotice('This website is already in your saved items.');
        return;
      }

      const title = new URL(value).hostname.replace(/^www\./i, '');

      const { error: insertError } = await supabase
        .from('saved_items')
        .insert({
          user_id: user.id,
          content_type: 'web_page',
          title,
          canonical_url: value,
          sort_order: savedItems.length
        });

      if (insertError) throw insertError;

      setNotice('Website saved to your BRITUME collection.');
    } catch (error) {
      setNotice(error.message || 'Could not save this website.');
    }
  };

  const removeSavedItem = async itemId => {
    try {
      const { error } = await supabase
        .from('saved_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;

      setSavedItems(current =>
        current.filter(item => item.id !== itemId)
      );

      setNotice('Saved item removed.');
    } catch (error) {
      setNotice(error.message || 'Could not remove this item.');
    }
  };

  const moveSavedItem = async (index, direction) => {
    const targetIndex = index + direction;

    if (targetIndex < 0 || targetIndex >= savedItems.length) return;

    const reordered = [...savedItems];

    [reordered[index], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[index]
    ];

    setSavedItems(reordered);

    try {
      const updates = reordered.map((item, position) =>
        supabase
          .from('saved_items')
          .update({ sort_order: position })
          .eq('id', item.id)
      );

      const results = await Promise.all(updates);
      const failed = results.find(result => result.error);

      if (failed?.error) throw failed.error;
    } catch (error) {
      setNotice(error.message || 'Could not update saved item order.');
      await loadSavedItems();
    }
  };

  useEffect(() => {
    if (page === 'saved') {
      loadSavedItems();
    }
  }, [page]);

  const savePowerLocation = () => {
    const country = powerCountry.trim();
    const area = powerArea.trim();

    if (!country || !area) {
      setNotice('Enter your country and area first.');
      return;
    }

    const location = { country, area };

    try {
      localStorage.setItem(
        'britume-power-location',
        JSON.stringify(location)
      );

      setSavedPowerLocation(location);
      setNotice('Your preferred power area has been saved.');
    } catch {
      setNotice('Could not save your power area on this device.');
    }
  };

  const useSavedPowerLocation = () => {
    if (savedPowerLocation) {
      setPowerCountry(savedPowerLocation.country);
      setPowerArea(savedPowerLocation.area);
    }
  };

  const refreshPowerDashboard = async () => {
    setPowerRefreshing(true);

    try {
      const response = await fetch(
        import.meta.env.BASE_URL +
        'power-updates.json?checked=' +
        Date.now(),
        { cache: 'no-store' }
      );

      if (!response.ok) {
        throw new Error(
          'The published power updates feed is not available yet.'
        );
      }

      const feed = await response.json();

      setPowerUpdates(
        Array.isArray(feed.items) ? feed.items : []
      );

      setPowerFeedUpdatedAt(feed.generatedAt || null);
      setPowerLastChecked(new Date());
      setNotice('Published electricity updates refreshed.');
    } catch (error) {
      setNotice(
        error.message || 'Could not load published power updates.'
      );
    } finally {
      setPowerRefreshing(false);
    }
  };

  const lookupWeather = async (
    requestedPlace = weatherLocation,
    saveAsDefault = false,
    updateHome = false
  ) => {
    const place = requestedPlace.trim();

    if (!place) {
      setNotice('Enter a city or town first.');
      return;
    }

    setWeatherLoading(true);
    setWeatherData(null);
    setNotice('');

    try {
      const geoResponse = await fetch(
        'https://geocoding-api.open-meteo.com/v1/search?name=' +
        encodeURIComponent(place) +
        '&count=5&language=en&format=json'
      );

      if (!geoResponse.ok) {
        throw new Error('Location search failed.');
      }

      const geo = await geoResponse.json();

      if (!geo.results?.length) {
        throw new Error('Location not found.');
      }

      const match = geo.results[0];

      const params = new URLSearchParams({
        latitude: String(match.latitude),
        longitude: String(match.longitude),
        current:
          'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
        daily:
          'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        forecast_days: '7',
        timezone: 'auto'
      });

      const response = await fetch(
        'https://api.open-meteo.com/v1/forecast?' + params
      );

      if (!response.ok) {
        throw new Error('Weather information is unavailable.');
      }

      const forecast = await response.json();

      if (!forecast.current || !forecast.daily) {
        throw new Error('Weather data was incomplete.');
      }

      const result = {
        place: match.name,
        admin: match.admin1,
        country: match.country,
        current: forecast.current,
        daily: forecast.daily
      };

      setWeatherData(result);

      if (updateHome) {
        setHomeWeatherData(result);
      }

      if (saveAsDefault) {
        setSavedWeatherLocation(place);
        setHomeWeatherData(result);

        localStorage.setItem('britume-weather-area', place);

        setNotice('Permanent weather area saved.');
      }
    } catch (error) {
      setNotice(error.message || 'Could not load weather.');
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    if (savedWeatherLocation) {
      lookupWeather(savedWeatherLocation, false, true);
    }
  }, []);

  useEffect(() => {
    refreshPowerDashboard();
  }, []);

  return (
    <div className="app-shell" data-theme={theme}>
      <Header onProfile={() => show('profile')} />

      {page === 'home' ? (
        <main className="home-page">
          <section className="welcome-block">
            <span className="eyebrow">WELCOME TO BRITUME</span>

            <h1>
              Discover more.
              <br />
              <em>Explore possibilities.</em>
            </h1>

            <p>
              One place to search, explore and connect with the world.
            </p>
          </section>

          <section className="search-panel">
            <form
              onSubmit={e => {
                e.preventDefault();
                doSearch();
              }}
            >
              <Search size={21} />

              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search anything worldwide..."
              />

              <button
                type="button"
                className="mic-button"
                onClick={() => setNotice('Voice search will be added later.')}
                aria-label="Voice search"
              >
                <Mic size={19} />
              </button>

              <button className="search-submit" type="submit">
                Search
              </button>
            </form>
          </section>

          <section className="quick-status">
            <button
              className="status-item"
              onClick={() => show('weather')}
            >
              <IconTile>
                <CloudSun size={22} />
              </IconTile>

              <span>
                <small>YOUR WEATHER</small>

                <b>
                  {savedWeatherLocation
                    ? homeWeatherData
                      ? `${Math.round(
                          homeWeatherData.current.temperature_2m
                        )}°C · ${savedWeatherLocation}`
                      : `${savedWeatherLocation} · Updating`
                    : 'Set your area'}
                </b>
              </span>

              <ChevronRight size={17} />
            </button>

            <button
              className="status-item"
              onClick={() => show('power')}
            >
              <IconTile>
                <Zap size={22} />
              </IconTile>

              <span>
                <small>POWER & OUTAGES</small>

                <b>
                  {savedPowerLocation
                    ? `${savedPowerLocation.area}, ${savedPowerLocation.country}`
                    : 'Check local power information'}
                </b>
              </span>

              <ChevronRight size={17} />
            </button>
          </section>

          <section className="member-updates-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">FROM THE COMMUNITY</span>
                <h2 className="section-title">BRITUME Members' Updates</h2>
              </div>
              <button className="text-link" onClick={loadMemberUpdates} disabled={memberUpdatesLoading}>
                <RefreshCw size={15} /> Refresh
              </button>
            </div>

            {memberUpdatesLoading ? (
              <div className="member-updates-empty">Loading updates from BRITUME members…</div>
            ) : memberUpdatesError ? (
              <div className="member-updates-empty">
                <b>Updates are unavailable right now.</b>
                <p>{memberUpdatesError}</p>
              </div>
            ) : memberUpdates.length === 0 ? (
              <div className="member-updates-empty">
                <b>No member updates yet</b>
                <p>When BRITUME members publish updates, they will appear here.</p>
              </div>
            ) : (
              <div className="member-updates-list">
                {memberUpdates.map(post => (
                  <article className="member-update-card" key={post.id}>
                    <div className="member-update-meta">
                      <span className="member-update-author">BRITUME Member</span>
                      <time dateTime={post.created_at}>{new Date(post.created_at).toLocaleString()}</time>
                    </div>
                    {post.content && <p className="member-update-content">{post.content}</p>}
                    {Array.isArray(post.media_paths) && post.media_paths.map(path => {
                      const mediaUrl = supabase.storage.from('create-media').getPublicUrl(path).data.publicUrl;
                      const isVideo = /\.(mp4|webm|mov)$/i.test(path);
                      return isVideo
                        ? <video className="member-update-media" key={path} src={mediaUrl} controls />
                        : <img className="member-update-media" key={path} src={mediaUrl} alt="BRITUME member update" loading="lazy" />;
                    })}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="explore-section">
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  YOUR WORLD, CONNECTED
                </span>

                <h2 className="section-title">
                  Explore BRITUME
                </h2>
              </div>

              <span className="section-count">04 SERVICES</span>
            </div>

            <div className="shortcut-grid">
              {shortcuts.map(item => (
                <button
                  className="shortcut"
                  key={item.id}
                  onClick={() => show(item.id)}
                >
                  <IconTile>
                    <item.icon size={23} />
                  </IconTile>

                  <span>{item.label}</span>

                  <ChevronRight
                    className="shortcut-arrow"
                    size={16}
                  />
                </button>
              ))}
            </div>
          </section>

        </main>
      ) : (
        <main className="subpage">
          {page !== 'chat' && (
            <button
              className="back-button"
              onClick={() => show('home')}
            >
              <ArrowLeft size={18} /> Back home
            </button>
          )}

          {page === 'chat' ? (
            <ChatInterface />
          ) : pageInfo ? (
            <>
              <div className="page-title">
                <IconTile>
                  <pageInfo.icon size={26} />
                </IconTile>

                <div>
                  <h1>{pageInfo.label}</h1>
                  <p>{pageInfo.detail}</p>
                </div>
              </div>

              {renderFeature()}
            </>
          ) : (
            renderSpecial()
          )}
        </main>
      )}

      <nav className="bottom-nav">
        <button
          className={page === 'home' ? 'active' : ''}
          onClick={() => show('home')}
        >
          <Home />
          <span>Home</span>
        </button>

        <button
          className={page === 'notifications' ? 'active' : ''}
          onClick={() => show('notifications')}
        >
          <BookOpen />
          <span>Diary</span>
        </button>

        <button
          className={page === 'settings' ? 'active' : ''}
          onClick={() => show('settings')}
        >
          <Settings />
          <span>Settings</span>
        </button>
      </nav>

      {notice && (
        <div className="toast" role="status">
          <span>{notice}</span>

          <button
            onClick={() => setNotice('')}
            aria-label="Dismiss"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </div>
  );

  function renderFeature() {
    if (page === 'private') {
      return <PrivateWorkspace />;
    }

    if (page === 'browser') {
      return (
        <section className="content-panel">
          <div className="browser-address">
            <Globe2 size={19} />

            <input
              value={browserUrl}
              onChange={e => setBrowserUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && openSite()}
              placeholder="Enter a website or search the web"
            />

            <button onClick={openSite}>Go</button>
          </div>

          <div className="browser-tools">
            <button onClick={saveCurrentWebsite}>
              <Bookmark />
              Save website
            </button>

            <button onClick={() => show('saved')}>
              <Bookmark />
              Saved items
            </button>

            <button
              onClick={() => setNotice('Browsing history will be implemented later.')}
            >
              <History />
              History
            </button>

            <button
              onClick={() => setNotice('Downloads will be managed in a later release.')}
            >
              <Download />
              Downloads
            </button>
          </div>

          <p className="muted">
            Websites open in a new browser tab in this web prototype.
          </p>
        </section>
      );
    }

    if (page === 'chat') {
      return <ChatInterface />;
    }

    if (page === 'sell') {
      return <WorldPublishSections section="sell" />;
    }

    if (page === 'create') {
      return <WorldPublishSections section="create" />;
    }

    if (page === 'reels') {
      return <WorldPublishSections section="reels" />;
    }

    return null;
  }

  function renderSpecial() {
    if (page === 'saved') {
      return (
        <section className="content-panel">
          <div className="page-title inline-title">
            <IconTile>
              <Bookmark />
            </IconTile>

            <div>
              <h1>Saved items</h1>
              <p>Your private BRITUME collection.</p>
            </div>

            <button
              className="secondary-button"
              onClick={loadSavedItems}
              disabled={savedItemsLoading}
            >
              <RefreshCw size={16} />
              {savedItemsLoading ? 'Loading…' : 'Refresh'}
            </button>
          </div>

          {savedItemsLoading ? (
            <p className="muted">Loading your saved items…</p>
          ) : savedItems.length === 0 ? (
            <div className="empty-state">
              <Bookmark size={35} />

              <b>No saved items yet</b>

              <p>
                Open Browser and save a website to start your collection.
              </p>
            </div>
          ) : (
            <div className="power-updates-list">
              {savedItems.map((item, index) => (
                <article
                  className="power-update-item"
                  key={item.id}
                >
                  <div className="power-update-meta">
                    <span>
                      {item.content_type.replace(/_/g, ' ')}
                    </span>

                    <span>
                      {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <b>{item.title || 'Saved item'}</b>

                  {item.description && (
                    <p>{item.description}</p>
                  )}

                  {item.canonical_url && (
                    <p>
                      <a
                        href={item.canonical_url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open saved website
                      </a>
                    </p>
                  )}

                  <div className="power-action-row">
                    <button
                      className="secondary-button"
                      disabled={index === 0}
                      onClick={() => moveSavedItem(index, -1)}
                    >
                      Move up
                    </button>

                    <button
                      className="secondary-button"
                      disabled={index === savedItems.length - 1}
                      onClick={() => moveSavedItem(index, 1)}
                    >
                      Move down
                    </button>

                    <button
                      className="secondary-button"
                      onClick={() => removeSavedItem(item.id)}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      );
    }

    if (page === 'notifications') {
      return (
        <section className="content-panel diary-panel">
          <div className="page-title inline-title">
            <IconTile><Bell /></IconTile>
            <div>
              <h1>My diary</h1>
              <p>Your private space for thoughts, plans and daily notes.</p>
            </div>
          </div>

          <div className="diary-compose">
            <label htmlFor="britume-diary-entry">Write a diary entry</label>
            <textarea
              id="britume-diary-entry"
              value={diaryText}
              onChange={event => setDiaryText(event.target.value)}
              placeholder="Write what happened today, an idea, or a reminder..."
              rows={5}
            />
            <button
              className="primary-button"
              disabled={!diaryText.trim()}
              onClick={() => {
                const entry = {
                  id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
                  text: diaryText.trim(),
                  createdAt: new Date().toISOString()
                };
                const nextEntries = [entry, ...diaryEntries];
                setDiaryEntries(nextEntries);
                try {
                  localStorage.setItem('britume-diary-entries', JSON.stringify(nextEntries));
                  setDiaryText('');
                  setNotice('Diary entry saved on this device.');
                } catch {
                  setNotice('Could not save this diary entry on this device.');
                }
              }}
            >
              <BookOpen size={17} /> Save diary entry
            </button>
          </div>

          <div className="diary-list-heading">
            <h2 className="section-title">Your diary</h2>
            <span>{diaryEntries.length} {diaryEntries.length === 1 ? 'entry' : 'entries'}</span>
          </div>

          {diaryEntries.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={34} />
              <b>Your diary is ready</b>
              <p>Your saved entries will appear here.</p>
            </div>
          ) : (
            <div className="diary-entry-list">
              {diaryEntries.map(entry => (
                <article className="diary-entry" key={entry.id}>
                  <div className="diary-entry-meta">
                    <time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleString()}</time>
                    <button
                      className="diary-delete"
                      aria-label="Delete diary entry"
                      onClick={() => {
                        const nextEntries = diaryEntries.filter(item => item.id !== entry.id);
                        setDiaryEntries(nextEntries);
                        try {
                          localStorage.setItem('britume-diary-entries', JSON.stringify(nextEntries));
                          setNotice('Diary entry deleted.');
                        } catch {
                          setNotice('Could not update your diary.');
                        }
                      }}
                    ><Trash2 size={16} /></button>
                  </div>
                  <p>{entry.text}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      );
    }

    if (page === 'weather') {
      return (
        <section className="content-panel">
          <div className="page-title inline-title">
            <IconTile>
              <CloudSun />
            </IconTile>

            <div>
              <h1>Weather</h1>
              <p>Live conditions and a 7-day forecast.</p>
            </div>
          </div>

          {savedWeatherLocation && (
            <div className="saved-weather-area">
              <b>Your permanent area</b>
              <p>{savedWeatherLocation}</p>

              <small>
                This area refreshes when BRITUME WORLD opens.
              </small>

              <button
                className="primary-button"
                onClick={() =>
                  lookupWeather(savedWeatherLocation, false, true)
                }
                disabled={weatherLoading}
              >
                Refresh permanent area
              </button>
            </div>
          )}

          <h3 className="section-title compact-title">
            Search another area
          </h3>

          <div className="browser-address">
            <MapPin />

            <input
              value={weatherLocation}
              onChange={e => setWeatherLocation(e.target.value)}
              onKeyDown={e =>
                e.key === 'Enter' && lookupWeather(weatherLocation)
              }
              placeholder="Enter a city or town"
            />

            <button
              onClick={() => lookupWeather(weatherLocation)}
              disabled={weatherLoading}
            >
              {weatherLoading ? 'Loading…' : 'Find'}
            </button>
          </div>

          {weatherLoading && (
            <p className="muted">Finding live weather…</p>
          )}

          {weatherData && (
            <>
              <div className="weather-search-result-heading">
                <h3>Weather search result</h3>

                <button
                  className="primary-button"
                  onClick={() =>
                    lookupWeather(weatherLocation, true, true)
                  }
                  disabled={weatherLoading}
                >
                  Save as permanent area
                </button>
              </div>

              <WeatherDetails data={weatherData} />
            </>
          )}

          {!weatherData && !weatherLoading && (
            <p className="muted">
              Search for a city or town to see current conditions
              and the next 7 days.
            </p>
          )}
        </section>
      );
    }

    if (page === 'power') {
      return (
        <section className="content-panel power-dashboard">
          <div className="page-title inline-title">
            <IconTile>
              <Zap />
            </IconTile>

            <div>
              <h1>Power & outages</h1>
              <p>Electricity information for your area.</p>
            </div>
          </div>

          <div className="power-location-box">
            <h3>Your location</h3>

            <label>Country</label>

            <div className="browser-address">
              <Globe2 />

              <input
                value={powerCountry}
                onChange={e => setPowerCountry(e.target.value)}
                placeholder="Enter your country"
              />
            </div>

            <label>City, town or area</label>

            <div className="browser-address">
              <MapPin />

              <input
                value={powerArea}
                onChange={e => setPowerArea(e.target.value)}
                placeholder="e.g. Gaborone, Broadhurst"
              />
            </div>

            <div className="power-action-row">
              <button
                className="primary-button"
                onClick={savePowerLocation}
              >
                <Bookmark size={16} /> Save area
              </button>

              <button
                className="secondary-button"
                onClick={useSavedPowerLocation}
                disabled={!savedPowerLocation}
              >
                Use saved area
              </button>
            </div>
          </div>

          <div className="power-status-panel">
            <div className="power-status-heading">
              <div>
                <small>POWER STATUS</small>
                <h2>Status not confirmed</h2>
              </div>

              <Info size={25} />
            </div>

            <p>
              BRITUME has not received a verified live outage update
              for this area. This does not mean there is an outage,
              and it does not confirm that electricity is available.
            </p>

            <small>
              {powerLastChecked
                ? 'Reports checked: ' + powerLastChecked.toLocaleString()
                : 'No published report check has been completed.'}
            </small>

            <button
              className="primary-button"
              onClick={refreshPowerDashboard}
              disabled={powerRefreshing}
            >
              <RefreshCw size={16} />
              {powerRefreshing ? 'Refreshing…' : 'Refresh dashboard'}
            </button>
          </div>

          <section className="power-updates-section">
            <div className="power-updates-heading">
              <div>
                <span className="eyebrow">
                  WORLDWIDE WEB MONITORING
                </span>

                <h3 className="section-title compact-title">
                  Published power updates
                </h3>

                <p className="muted">
                  Reports discovered from public websites. New results
                  appear when the collector runs.
                </p>
              </div>

              <button
                className="secondary-button"
                onClick={refreshPowerDashboard}
                disabled={powerRefreshing}
              >
                <RefreshCw size={15} />
                {powerRefreshing ? 'Checking…' : 'Check updates'}
              </button>
            </div>

            {powerFeedUpdatedAt && (
              <p className="muted">
                Feed collected:{' '}
                {new Date(powerFeedUpdatedAt).toLocaleString()}
              </p>
            )}

            {powerUpdates.length > 0 ? (
              powerUpdates.slice(0, 40).map((item, index) => (
                <article
                  className="power-update-item"
                  key={item.link || index}
                >
                  <div className="power-update-meta">
                    <span>
                      {item.category || 'Electricity news'}
                    </span>

                    <span>
                      {item.published
                        ? new Date(item.published).toLocaleString()
                        : 'Publication date unavailable'}
                    </span>
                  </div>

                  <b>{item.title}</b>

                  <p>
                    {item.summary ||
                      'Open the original source for more information.'}
                  </p>

                  <div className="power-update-footer">
                    <small>
                      {item.source || 'Web source'} ·{' '}
                      {item.country || 'Country not classified'}
                    </small>

                    <a
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Read original update ↗
                    </a>
                  </div>
                </article>
              ))
            ) : (
              <div className="empty-state">
                <Info size={25} />

                <b>No collected reports yet</b>

                <p>
                  Run the power-updates workflow in GitHub Actions.
                  Reports will appear here after the feed is published.
                </p>
              </div>
            )}

            <p className="muted">
              These are published web reports, not verified live
              electricity status for your area. Check the original
              source for current local information.
            </p>
          </section>

          <h3 className="section-title compact-title">
            Power information
          </h3>

          <div className="power-info-list">
            <PowerInfo
              icon={CalendarDays}
              title="Planned load-shedding"
              description="Published schedules and interruption times may appear in the reports above when discovered."
            />

            <PowerInfo
              icon={AlertTriangle}
              title="Unexpected outages"
              description="Unplanned faults are listed separately from scheduled maintenance when the source provides enough information."
            />

            <PowerInfo
              icon={MapPin}
              title="Affected areas"
              description="Affected streets, suburbs, wards and towns may be displayed when identified by a published report."
            />

            <PowerInfo
              icon={Clock}
              title="Restoration updates"
              description="Estimated restoration times and notices may appear when published by a source."
            />

            <PowerInfo
              icon={CheckCircle}
              title="Restored electricity"
              description="Published restored-service notices are shown separately from other electricity reports."
            />
          </div>

          {powerCountry.trim().toLowerCase() === 'botswana' && (
            <>
              <h3 className="section-title compact-title">
                Botswana Power Corporation
              </h3>

              <div className="power-provider-card">
                <div className="power-provider-heading">
                  <b>BPC customer support</b>
                  <span>Official contact information</span>
                </div>

                <div className="provider-contact">
                  <Phone />
                  <div>
                    <small>Contact Centre</small>
                    <b>16266</b>
                  </div>
                  <a href="tel:16266">Call</a>
                </div>

                <div className="provider-contact">
                  <Phone />
                  <div>
                    <small>Toll-free number</small>
                    <b>0800 600 147</b>
                  </div>
                  <a href="tel:0800600147">Call</a>
                </div>

                <div className="provider-contact">
                  <MessageCircle />
                  <div>
                    <small>WhatsApp</small>
                    <b>+267 76 606 414</b>
                  </div>
                  <a
                    href="https://wa.me/26776606414"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open
                  </a>
                </div>

                <div className="provider-contact">
                  <Mail />
                  <div>
                    <small>Email</small>
                    <b>Contactcentre@bpc.bw</b>
                  </div>
                  <a href="mailto:Contactcentre@bpc.bw">Email</a>
                </div>

                <div className="provider-contact">
                  <Zap />
                  <div>
                    <small>USSD self-service</small>
                    <b>*192#</b>
                  </div>
                </div>
              </div>

              <div className="power-sms-card">
                <MessageCircle size={22} />

                <div>
                  <b>Free BPC SMS outage alerts</b>

                  <p>
                    BPC offers SMS notifications for outages and
                    service notices. Customers select their city and
                    area or ward when subscribing.
                  </p>

                  <small>
                    Subscription is managed by BPC, not by BRITUME.
                  </small>

                  <a
                    href="https://www.bpc.bw/subscriptions/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    BPC SMS subscriptions <ChevronRight size={14} />
                  </a>
                </div>
              </div>
            </>
          )}

          <div className="privacy-note">
            <ShieldCheck />

            <div>
              <b>Information accuracy</b>

              <p>
                BRITUME will only label an area “No load-shedding today”
                when a current, reliable provider source confirms it.
                Missing or delayed data will not be treated as proof
                that there is no interruption.
              </p>
            </div>
          </div>

          <p className="muted">
            BRITUME collects published power reports from public
            websites. Collection is periodic and does not provide
            live grid-status confirmation.
          </p>
        </section>
      );
    }

    if (page === 'profile') {
      return (
        <section className="content-panel">
          <div className="empty-state">
            <UserCircle size={38} />

            <b>Your BRITUME profile</b>

            <p>
              Sign-in and account management will be connected to
              the backend.
            </p>
          </div>
        </section>
      );
    }

    if (page === 'settings') {
      return (
        <section className="content-panel">
          <h1 className="section-title">
            Settings & security
          </h1>

          <button
            className="setting-row theme-setting"
            onClick={toggleTheme}
          >
            {theme === 'light' ? <Moon /> : <Sun />}
            <span>
              <b>Appearance</b>
              <small>
                {theme === 'light'
                  ? 'Light mode enabled'
                  : 'Dark mode enabled'}
              </small>
            </span>
            <strong>
              {theme === 'light'
                ? 'Switch to dark'
                : 'Switch to light'}
            </strong>
          </button>

          <button
            className="setting-row"
            onClick={() => setProfileLocked(!profileLocked)}
          >
            <LockKeyhole />

            <span>
              <b>App lock</b>
              <small>Demo PIN setting</small>
            </span>

            <strong>{profileLocked ? 'On' : 'Off'}</strong>
          </button>

          {profileLocked && (
            <div className="pin-box">
              <label>Set a demo PIN</label>

              <input
                value={pin}
                onChange={e =>
                  setPin(
                    e.target.value.replace(/\D/g, '').slice(0, 6)
                  )
                }
                type="password"
                inputMode="numeric"
                placeholder="Enter 4–6 digits"
              />

              <small>
                Demo only. Secure device authentication is not implemented.
              </small>
            </div>
          )}

          <button
            className="setting-row"
            onClick={() => show('private')}
          >
            <ShieldCheck />

            <span>
              <b>Private workspace</b>
              <small>Owner and employee access</small>
            </span>

            <ChevronRight />
          </button>

          <button
            className="setting-row"
            onClick={() => {
              localStorage.removeItem('britume-weather-area');
              setSavedWeatherLocation('');
              setHomeWeatherData(null);
              setWeatherData(null);
              setWeatherLocation('');
              setNotice('Permanent weather area cleared.');
            }}
          >
            <CloudSun />

            <span>
              <b>Clear permanent weather area</b>
              <small>Remove saved weather location</small>
            </span>

            <ChevronRight />
          </button>

          <button
            className="setting-row"
            onClick={() => {
              localStorage.removeItem('britume-power-location');
              setSavedPowerLocation(null);
              setPowerCountry('Botswana');
              setPowerArea('');
              setNotice('Saved power area cleared.');
            }}
          >
            <Zap />

            <span>
              <b>Clear saved power area</b>
              <small>Remove saved electricity location</small>
            </span>

            <ChevronRight />
          </button>
        </section>
      );
    }

    return (
      <section className="content-panel">
        <h1 className="section-title">{page}</h1>
      </section>
    );
  }
}
