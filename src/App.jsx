
import React, { useEffect, useState } from 'react';
import {
  Search, Mic, UserCircle, MessageCircle, ShoppingBag,
  PlusSquare, Clapperboard, Globe2, LockKeyhole, CloudSun,
  Zap, Home, Compass, Bookmark, Settings, ShieldCheck,
  ArrowLeft, X, Send, Image, Video, MapPin, ChevronRight,
  Download, History, RefreshCw, Phone, Mail, CalendarDays,
  AlertTriangle, Clock, CheckCircle, Info
} from 'lucide-react';

import worldImage from './assets/world-globe.jpg';

const shortcuts = [
  { id:'chat', label:'Chat', icon:MessageCircle, detail:'Connect and communicate with people.' },
  { id:'sell', label:'Sell', icon:ShoppingBag, detail:'Discover products and services.' },
  { id:'create', label:'Create', icon:PlusSquare, detail:'Create and publish content.' },
  { id:'reels', label:'Reels', icon:Clapperboard, detail:'Explore short-form videos.' },
  { id:'browser', label:'Browser', icon:Globe2, detail:'Visit websites across the internet.' },
  { id:'private', label:'Private', icon:LockKeyhole, detail:'Private browsing.' }
];

function NeumoIcon({ children }) {
  return <span className="neumo-icon">{children}</span>;
}

function Header({ onProfile }) {
  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-mark">B</span>
        <div>
          <strong>BRITUME WORLD</strong>
          <small>Brilliance of Possibilities</small>
        </div>
      </div>
      <button className="icon-button" onClick={onProfile} aria-label="Profile">
        <UserCircle size={25}/>
      </button>
    </header>
  );
}

function weatherDescription(code) {
  if (code === 0) return 'Clear sky';
  if ([1,2,3].includes(code)) return 'Partly cloudy';
  if ([45,48].includes(code)) return 'Fog';
  if ([51,53,55].includes(code)) return 'Drizzle';
  if ([61,63,65,80,81,82].includes(code)) return 'Rain';
  if ([71,73,75,77,85,86].includes(code)) return 'Snow';
  if ([95,96,99].includes(code)) return 'Thunderstorm';
  return 'Weather conditions';
}

function WeatherDetails({ data }) {
  if (!data) return null;

  return (
    <>
      <div className="weather-current">
        <div>
          <span className="weather-place">
            {data.place}{data.admin ? ', ' + data.admin : ''}, {data.country}
          </span>
          <h2>{Math.round(data.current.temperature_2m)}°C</h2>
          <b>{weatherDescription(data.current.weather_code)}</b>
          <p>Feels like {Math.round(data.current.apparent_temperature)}°C</p>
        </div>
        <CloudSun size={52}/>
      </div>

      <div className="weather-stats">
        <div><small>Humidity</small><b>{data.current.relative_humidity_2m}%</b></div>
        <div><small>Wind</small><b>{data.current.wind_speed_10m} km/h</b></div>
        <div><small>Precipitation</small><b>{data.current.precipitation} mm</b></div>
      </div>

      <h3 className="forecast-heading">7-day forecast</h3>

      <div className="forecast-list">
        {data.daily.time.map((day, index) => (
          <div className="forecast-day" key={day}>
            <b>{index === 0 ? 'Today' : new Intl.DateTimeFormat('en', {weekday:'short'}).format(new Date(day + 'T12:00:00'))}</b>
            <span>{weatherDescription(data.daily.weather_code[index])}</span>
            <small>{data.daily.precipitation_probability_max?.[index] ?? '—'}% rain</small>
            <strong>
              {Math.round(data.daily.temperature_2m_max[index])}° /
              {Math.round(data.daily.temperature_2m_min[index])}°C
            </strong>
          </div>
        ))}
      </div>
      <p className="muted">Weather data by Open-Meteo.</p>
    </>
  );
}

function PowerStatusCard({ title, description, icon: Icon }) {
  return (
    <div className="power-info-card">
      <div className="power-info-icon"><Icon size={20}/></div>
      <div>
        <b>{title}</b>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState('home');
  const [query, setQuery] = useState('');
  const [browserUrl, setBrowserUrl] = useState('');
  const [notice, setNotice] = useState('');
  const [chatText, setChatText] = useState('');
  const [messages, setMessages] = useState([]);
  const [profileLocked, setProfileLocked] = useState(false);
  const [pin, setPin] = useState('');

  const [weatherLocation, setWeatherLocation] = useState('');
  const [savedWeatherLocation, setSavedWeatherLocation] = useState(() => {
    try { return localStorage.getItem('britume-weather-area') || ''; }
    catch { return ''; }
  });
  const [weatherData, setWeatherData] = useState(null);
  const [homeWeatherData, setHomeWeatherData] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(false);

  const [powerCountry, setPowerCountry] = useState('Botswana');
  const [powerArea, setPowerArea] = useState('');
  const [savedPowerLocation, setSavedPowerLocation] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('britume-power-location') || 'null');
    } catch { return null; }
  });

  const [powerLastChecked, setPowerLastChecked] = useState(null);
  const [powerRefreshing, setPowerRefreshing] = useState(false);

  const pageInfo = shortcuts.find(item => item.id === page);

  const show = (id) => {
    setPage(id);
    setNotice('');
  };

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

  const sendMessage = () => {
    if (!chatText.trim()) return;
    setMessages([...messages, {text:chatText, from:'You'}]);
    setChatText('');
    setNotice('Demo message saved on this device. Messaging backend is not connected yet.');
  };

  const savePowerLocation = () => {
    const country = powerCountry.trim();
    const area = powerArea.trim();

    if (!country || !area) {
      setNotice('Enter your country and area first.');
      return;
    }

    const location = {country, area};

    try {
      localStorage.setItem('britume-power-location', JSON.stringify(location));
      setSavedPowerLocation(location);
      setNotice('Your preferred power area has been saved.');
    } catch {
      setNotice('Could not save your power area on this device.');
    }
  };

  const useSavedPowerLocation = () => {
    if (!savedPowerLocation) return;
    setPowerCountry(savedPowerLocation.country);
    setPowerArea(savedPowerLocation.area);
  };

  // The current BPC public website does not provide a verified
  // public API for direct live outage retrieval.
  // This refresh updates the check time, not the outage status.
  const refreshPowerDashboard = () => {
    setPowerRefreshing(true);
    setPowerLastChecked(new Date());

    window.setTimeout(() => {
      setPowerRefreshing(false);
    }, 500);

    setNotice(
      'Dashboard refreshed. BPC live outage data is not yet connected, so no live status has been assumed.'
    );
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
        encodeURIComponent(place) + '&count=5&language=en&format=json'
      );

      if (!geoResponse.ok) throw new Error('Location search failed.');

      const geo = await geoResponse.json();
      if (!geo.results?.length) throw new Error('Location not found.');

      const match = geo.results[0];

      const params = new URLSearchParams({
        latitude: String(match.latitude),
        longitude: String(match.longitude),
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
        forecast_days: '7',
        timezone: 'auto'
      });

      const response = await fetch('https://api.open-meteo.com/v1/forecast?' + params);
      if (!response.ok) throw new Error('Weather information is unavailable.');

      const forecast = await response.json();
      if (!forecast.current || !forecast.daily) throw new Error('Weather data was incomplete.');

      const result = {
        place: match.name,
        admin: match.admin1,
        country: match.country,
        current: forecast.current,
        daily: forecast.daily
      };

      setWeatherData(result);
      if (updateHome) setHomeWeatherData(result);

      if (saveAsDefault) {
        setSavedWeatherLocation(place);
        setHomeWeatherData(result);
        localStorage.setItem('britume-weather-area', place);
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
    // Initial weather refresh only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="app-shell">
      <Header onProfile={() => show('profile')}/>

      {page === 'home' ? (
        <main className="home-page">
          <section className="search-panel neumorphic">
            <form onSubmit={e => {e.preventDefault(); doSearch();}}>
              <Search size={21}/>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search anything worldwide..."
              />
              <button
                type="button"
                className="bare-icon"
                onClick={() => setNotice('Voice search will be added later.')}
                aria-label="Voice search"
              >
                <Mic size={20}/>
              </button>
              <button className="search-submit" type="submit">Search</button>
            </form>
          </section>

          <section className="info-grid">
            <button className="info-tile neumorphic" onClick={() => show('weather')}>
              <NeumoIcon><CloudSun/></NeumoIcon>
              <span>
                <b>Weather</b>
                <small>
                  {savedWeatherLocation
                    ? homeWeatherData
                      ? savedWeatherLocation + ' · ' + Math.round(homeWeatherData.current.temperature_2m) + '°C'
                      : savedWeatherLocation + ' · Updating…'
                    : 'Choose your permanent area'}
                </small>
              </span>
              <ChevronRight size={17}/>
            </button>

            <button className="info-tile neumorphic" onClick={() => show('power')}>
              <NeumoIcon><Zap/></NeumoIcon>
              <span>
                <b>Power & outages</b>
                <small>
                  {savedPowerLocation
                    ? savedPowerLocation.area + ', ' + savedPowerLocation.country
                    : 'Worldwide power information'}
                </small>
              </span>
              <ChevronRight size={17}/>
            </button>
          </section>

          <section className="shortcut-section">
            <div className="section-heading">
              <h2>Explore BRITUME WORLD</h2>
              <span>6 services</span>
            </div>
            <div className="shortcut-row">
              {shortcuts.map(item => (
                <button className="shortcut" key={item.id} onClick={() => show(item.id)}>
                  <NeumoIcon><item.icon size={23}/></NeumoIcon>
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="world-banner">
            <img src={worldImage} alt="Digital world map"/>
            <div className="banner-overlay">
              <span>ONE WORLD. MANY POSSIBILITIES.</span>
              <h2>Discover more.<br/>Go beyond.</h2>
              <button onClick={() => show('browser')}>Explore the web</button>
            </div>
          </section>

          <section className="discover-section">
            <div className="section-heading">
              <h2>Discover</h2>
              <button onClick={() => show('browser')}>Explore web <ChevronRight size={16}/></button>
            </div>
            <div className="discover-card neumorphic">
              <Compass size={23}/>
              <div>
                <b>Your world starts here</b>
                <p>Search the web, visit websites and explore new ideas.</p>
              </div>
            </div>
          </section>
        </main>
      ) : (
        <main className="subpage">
          <button className="back-button" onClick={() => show('home')}>
            <ArrowLeft size={18}/> Home
          </button>

          {pageInfo ? (
            <>
              <div className="page-title">
                <NeumoIcon><pageInfo.icon size={27}/></NeumoIcon>
                <div>
                  <h1>{pageInfo.label}</h1>
                  <p>{pageInfo.detail}</p>
                </div>
              </div>
              {renderFeature()}
            </>
          ) : renderSpecial()}
        </main>
      )}

      <nav className="bottom-nav">
        <button className={page === 'home' ? 'active' : ''} onClick={() => show('home')}>
          <Home/><span>Home</span>
        </button>
        <button className={page === 'browser' ? 'active' : ''} onClick={() => show('browser')}>
          <Globe2/><span>Browser</span>
        </button>
        <button className={page === 'saved' ? 'active' : ''} onClick={() => show('saved')}>
          <Bookmark/><span>Saved</span>
        </button>
        <button className={page === 'settings' ? 'active' : ''} onClick={() => show('settings')}>
          <Settings/><span>Settings</span>
        </button>
      </nav>

      {notice && (
        <div className="toast" role="status">
          <span>{notice}</span>
          <button onClick={() => setNotice('')}><X size={16}/></button>
        </div>
      )}
    </div>
  );

  function renderFeature() {
    if (page === 'browser' || page === 'private') {
      return (
        <section className="content-panel neumorphic">
          <div className="browser-address">
            <Globe2 size={19}/>
            <input
              value={browserUrl}
              onChange={e => setBrowserUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && openSite()}
              placeholder="Enter a website or search the web"
            />
            <button onClick={openSite}>Go</button>
          </div>

          <div className="browser-tools">
            <button onClick={() => setNotice('Bookmarks will be connected later.')}><Bookmark/>Bookmarks</button>
            <button onClick={() => setNotice('Browsing history will be implemented later.')}><History/>History</button>
            <button onClick={() => setNotice('Downloads will be managed in a later release.')}><Download/>Downloads</button>
          </div>

          {page === 'private' && (
            <div className="privacy-note">
              <ShieldCheck/>
              <div>
                <b>Private browsing</b>
                <p>This prototype opens websites in a separate browser tab. Full private-session isolation is not implemented yet.</p>
              </div>
            </div>
          )}
          <p className="muted">Websites open in a new browser tab in this web prototype.</p>
        </section>
      );
    }

    if (page === 'chat') {
      return (
        <section className="content-panel neumorphic">
          <div className="empty-state">
            <MessageCircle size={35}/>
            <b>Your conversations</b>
            <p>Real-time messaging requires the backend connection.</p>
          </div>
          <div className="composer">
            <input value={chatText} onChange={e => setChatText(e.target.value)} placeholder="Write a message..."/>
            <button onClick={sendMessage}><Send size={18}/></button>
          </div>
          {messages.map((message, index) => (
            <div className="message-bubble" key={index}>
              <b>{message.from}</b><p>{message.text}</p>
            </div>
          ))}
        </section>
      );
    }

    if (page === 'sell') {
      return (
        <section className="content-panel neumorphic">
          <div className="empty-state">
            <ShoppingBag size={35}/>
            <b>BRITUME Marketplace</b>
            <p>Seller accounts, product listings, checkout and payments will be added in later stages.</p>
            <button className="primary-button" onClick={() => setNotice('Marketplace publishing requires backend and payment setup.')}>Start selling</button>
          </div>
        </section>
      );
    }

    if (page === 'create') {
      return (
        <section className="content-panel neumorphic">
          <div className="create-actions">
            <button onClick={() => setNotice('Text publishing will be implemented later.')}><PlusSquare/>Write a post</button>
            <button onClick={() => setNotice('Image uploads will be connected to storage.')}><Image/>Upload image</button>
            <button onClick={() => setNotice('Video uploads will be connected to storage.')}><Video/>Upload video</button>
          </div>
          <p className="muted">Create and publish content for the BRITUME WORLD community.</p>
        </section>
      );
    }

    if (page === 'reels') {
      return (
        <section className="content-panel neumorphic">
          <div className="empty-state">
            <Clapperboard size={35}/>
            <b>BRITUME Reels</b>
            <p>Short videos will appear here when video feeds and uploads are implemented.</p>
          </div>
        </section>
      );
    }

    return null;
  }

  function renderSpecial() {
    if (page === 'weather') {
      return (
        <section className="content-panel neumorphic">
          <div className="page-title">
            <CloudSun/>
            <div><h1>Weather</h1><p>Live conditions and a 7-day forecast.</p></div>
          </div>

          {savedWeatherLocation && (
            <div className="saved-weather-area">
              <b>Your permanent area</b>
              <p>{savedWeatherLocation}</p>
              <small>This area refreshes when BRITUME WORLD opens.</small>
              <button className="primary-button" onClick={() => lookupWeather(savedWeatherLocation, false, true)} disabled={weatherLoading}>
                Refresh permanent area
              </button>
            </div>
          )}

          <h3 className="forecast-heading">Search another area</h3>
          <div className="browser-address">
            <MapPin/>
            <input
              value={weatherLocation}
              onChange={e => setWeatherLocation(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && lookupWeather(weatherLocation)}
              placeholder="Enter a city or town"
            />
            <button onClick={() => lookupWeather(weatherLocation)} disabled={weatherLoading}>
              {weatherLoading ? 'Loading…' : 'Find'}
            </button>
          </div>

          {weatherLoading && <p className="muted">Finding live weather…</p>}

          {weatherData && (
            <>
              <div className="weather-search-result-heading">
                <h3>Weather search result</h3>
                <button className="primary-button" onClick={() => lookupWeather(weatherLocation, true, true)} disabled={weatherLoading}>
                  Save as permanent area
                </button>
              </div>
              <WeatherDetails data={weatherData}/>
            </>
          )}

          {!weatherData && !weatherLoading && (
            <p className="muted">Search for a city or town to see current conditions and the next 7 days.</p>
          )}
        </section>
      );
    }

    if (page === 'power') {
      return (
        <section className="content-panel neumorphic power-dashboard">
          <div className="page-title">
            <NeumoIcon><Zap size={27}/></NeumoIcon>
            <div>
              <h1>Power & outages</h1>
              <p>Electricity information for your area.</p>
            </div>
          </div>

          <div className="power-location-box">
            <h3>Your location</h3>

            <label>Country</label>
            <div className="browser-address">
              <Globe2 size={18}/>
              <input
                value={powerCountry}
                onChange={e => setPowerCountry(e.target.value)}
                placeholder="Enter your country"
              />
            </div>

            <label>City, town or area</label>
            <div className="browser-address">
              <MapPin size={18}/>
              <input
                value={powerArea}
                onChange={e => setPowerArea(e.target.value)}
                placeholder="e.g. Gaborone, Broadhurst"
              />
            </div>

            <div className="power-action-row">
              <button className="primary-button" onClick={savePowerLocation}>
                <Bookmark size={16}/> Save area
              </button>
              <button className="primary-button" onClick={useSavedPowerLocation} disabled={!savedPowerLocation}>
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
              <Info size={25}/>
            </div>
            <p>
              BRITUME has not yet received a verified live outage update
              for this area. This does not mean there is an outage, and
              it does not confirm that electricity is available.
            </p>
            <small>
              {powerLastChecked
                ? 'Dashboard checked: ' + powerLastChecked.toLocaleString()
                : 'No live provider check has been completed.'}
            </small>
            <button className="primary-button" onClick={refreshPowerDashboard} disabled={powerRefreshing}>
              <RefreshCw size={16}/> {powerRefreshing ? 'Refreshing…' : 'Refresh dashboard'}
            </button>
          </div>

          <h3 className="forecast-heading">Power information</h3>

          <PowerStatusCard
            icon={CalendarDays}
            title="Planned load-shedding"
            description="Planned schedules and interruption times will appear here when verified provider data is connected."
          />

          <PowerStatusCard
            icon={AlertTriangle}
            title="Unexpected outages"
            description="Unplanned faults and interruptions will be listed separately from scheduled maintenance."
          />

          <PowerStatusCard
            icon={MapPin}
            title="Affected areas"
            description="Affected streets, suburbs, wards and towns will be displayed when the provider identifies them."
          />

          <PowerStatusCard
            icon={Clock}
            title="Restoration updates"
            description="Estimated restoration times and confirmed restoration notices will appear here when published."
          />

          <PowerStatusCard
            icon={CheckCircle}
            title="Restored electricity"
            description="Confirmed restored-service notices will be shown separately from active interruptions."
          />

          {powerCountry.trim().toLowerCase() === 'botswana' && (
            <>
              <h3 className="forecast-heading">Botswana Power Corporation</h3>

              <div className="power-provider-card">
                <div className="power-provider-heading">
                  <b>BPC customer support</b>
                  <span>Official contact information</span>
                </div>

                <div className="provider-contact">
                  <Phone size={18}/>
                  <div><small>Contact Centre</small><b>16266</b></div>
                  <a href="tel:16266">Call</a>
                </div>

                <div className="provider-contact">
                  <Phone size={18}/>
                  <div><small>Toll-free number</small><b>0800 600 147</b></div>
                  <a href="tel:0800600147">Call</a>
                </div>

                <div className="provider-contact">
                  <MessageCircle size={18}/>
                  <div><small>WhatsApp</small><b>+267 76 606 414</b></div>
                  <a href="https://wa.me/26776606414" target="_blank" rel="noreferrer">Open</a>
                </div>

                <div className="provider-contact">
                  <Mail size={18}/>
                  <div><small>Email</small><b>Contactcentre@bpc.bw</b></div>
                  <a href="mailto:Contactcentre@bpc.bw">Email</a>
                </div>

                <div className="provider-contact">
                  <Zap size={18}/>
                  <div><small>USSD self-service</small><b>*192#</b></div>
                </div>
              </div>

              <div className="power-sms-card">
                <MessageCircle size={22}/>
                <div>
                  <b>Free BPC SMS outage alerts</b>
                  <p>
                    BPC offers free SMS notifications for outages and service
                    notices. Customers select their city and area or ward when
                    subscribing.
                  </p>
                  <small>Subscription is managed by BPC, not by BRITUME.</small>
                </div>
              </div>
            </>
          )}

          <div className="privacy-note">
            <ShieldCheck/>
            <div>
              <b>Information accuracy</b>
              <p>
                BRITUME will only label an area “No load-shedding today”
                when a current, reliable provider source confirms it.
                Old notices, missing data and delayed updates will not be
                treated as proof that there is no interruption.
              </p>
            </div>
          </div>

          <p className="muted">
            The dashboard is now internal to BRITUME. The live electricity
            provider data connection is a separate development task.
          </p>
        </section>
      );
    }

    if (page === 'profile') {
      return (
        <section className="content-panel neumorphic">
          <div className="empty-state">
            <UserCircle size={38}/>
            <b>Your BRITUME profile</b>
            <p>Sign-in and account management will be connected to the backend.</p>
          </div>
        </section>
      );
    }

    if (page === 'settings') {
      return (
        <section className="content-panel neumorphic">
          <h1>Settings & security</h1>

          <button className="setting-row" onClick={() => setProfileLocked(!profileLocked)}>
            <LockKeyhole/>
            <span><b>App lock</b><small>Demo PIN setting</small></span>
            <span className="setting-state">{profileLocked ? 'On' : 'Off'}</span>
          </button>

          {profileLocked && (
            <div className="pin-box">
              <label>Set a demo PIN</label>
              <input
                value={pin}
                onChange={e => setPin(e.target.value.replace(/\D/g,'').slice(0,6))}
                type="password"
                inputMode="numeric"
                placeholder="Enter 4–6 digits"
              />
              <small>Demo only. Secure device authentication is not implemented.</small>
            </div>
          )}

          <button className="setting-row" onClick={() => show('private')}>
            <ShieldCheck/>
            <span><b>Private browsing</b><small>Open private browsing</small></span>
            <ChevronRight/>
          </button>

          <button className="setting-row" onClick={() => {
            localStorage.removeItem('britume-weather-area');
            setSavedWeatherLocation('');
            setHomeWeatherData(null);
            setWeatherData(null);
            setWeatherLocation('');
            setNotice('Permanent weather area cleared.');
          }}>
            <CloudSun/>
            <span><b>Clear permanent weather area</b><small>Remove saved weather location</small></span>
            <ChevronRight/>
          </button>

          <button className="setting-row" onClick={() => {
            localStorage.removeItem('britume-power-location');
            setSavedPowerLocation(null);
            setPowerCountry('Botswana');
            setPowerArea('');
            setNotice('Saved power area cleared.');
          }}>
            <Zap/>
            <span><b>Clear saved power area</b><small>Remove saved electricity location</small></span>
            <ChevronRight/>
          </button>
        </section>
      );
    }

    if (page === 'saved') {
      return (
        <section className="content-panel neumorphic">
          <h1>Saved items</h1>
          <div className="empty-state">
            <Bookmark size={35}/>
            <b>Your saved pages will appear here</b>
            <p>Bookmark storage will be added with the browser and account services.</p>
          </div>
        </section>
      );
    }

    return (
      <section className="content-panel neumorphic">
        <h1>{page}</h1>
      </section>
    );
  }
}
