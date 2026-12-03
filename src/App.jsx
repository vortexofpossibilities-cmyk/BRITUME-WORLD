
import React, { useEffect, useMemo, useState } from 'react';
import {
  Search, Mic, UserCircle, MessageCircle, ShoppingBag,
  PlusSquare, Clapperboard, Globe2, LockKeyhole, CloudSun,
  Zap, Home, Compass, Bookmark, Settings, ShieldCheck,
  ArrowLeft, ExternalLink, X, Send, Image, Video, MapPin,
  ChevronRight, Download, History
} from 'lucide-react';

import worldImage from './assets/world-globe.jpg';

const shortcuts = [
  { id:'chat', label:'Chat', icon:MessageCircle, detail:'Connect and communicate with people.' },
  { id:'sell', label:'Sell', icon:ShoppingBag, detail:'Discover products and services from sellers around the world.' },
  { id:'create', label:'Create', icon:PlusSquare, detail:'Create and publish your own content.' },
  { id:'reels', label:'Reels', icon:Clapperboard, detail:'Explore short-form videos.' },
  { id:'browser', label:'Browser', icon:Globe2, detail:'Visit websites across the internet.' },
  { id:'private', label:'Private', icon:LockKeyhole, detail:'Browse privately without saving local browsing history.' },
];

function NeumoIcon({ children, className='' }) {
  return <span className={`neumo-icon ${className}`}>{children}</span>;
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
      <button className="icon-button" aria-label="Profile" onClick={onProfile}>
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
  if ([56,57].includes(code)) return 'Freezing drizzle';
  if ([61,63,65].includes(code)) return 'Rain';
  if ([66,67].includes(code)) return 'Freezing rain';
  if ([71,73,75,77].includes(code)) return 'Snow';
  if ([80,81,82].includes(code)) return 'Rain showers';
  if ([85,86].includes(code)) return 'Snow showers';
  if ([95,96,99].includes(code)) return 'Thunderstorm';
  return 'Weather conditions';
}

function formatForecastDay(day, index) {
  if (index === 0) return 'Today';

  return new Intl.DateTimeFormat('en', {
    weekday: 'short'
  }).format(new Date(day + 'T12:00:00'));
}

function WeatherDetails({ data }) {
  if (!data) return null;

  return (
    <>
      <div className="weather-current">
        <div>
          <span className="weather-place">
            {data.place}
            {data.admin ? ', ' + data.admin : ''}
            , {data.country}
          </span>

          <h2>{Math.round(data.current.temperature_2m)}°C</h2>

          <b>{weatherDescription(data.current.weather_code)}</b>

          <p>
            Feels like {Math.round(data.current.apparent_temperature)}°C
          </p>
        </div>

        <CloudSun size={52}/>
      </div>

      <div className="weather-stats">
        <div>
          <small>Humidity</small>
          <b>{data.current.relative_humidity_2m}%</b>
        </div>

        <div>
          <small>Wind</small>
          <b>
            {data.current.wind_speed_10m}{' '}
            {data.currentUnits.wind_speed_10m}
          </b>
        </div>

        <div>
          <small>Precipitation</small>
          <b>
            {data.current.precipitation}{' '}
            {data.currentUnits.precipitation}
          </b>
        </div>
      </div>

      <h3 className="forecast-heading">7-day forecast</h3>

      <div className="forecast-list">
        {data.daily.time.map((day, index) => (
          <div className="forecast-day" key={day}>
            <b>{formatForecastDay(day, index)}</b>

            <span>
              {weatherDescription(data.daily.weather_code[index])}
            </span>

            <small>
              {data.daily.precipitation_probability_max?.[index] ?? '—'}% rain
            </small>

            <strong>
              {Math.round(data.daily.temperature_2m_max[index])}°
              {' / '}
              {Math.round(data.daily.temperature_2m_min[index])}°C
            </strong>
          </div>
        ))}
      </div>

      <p className="weather-attribution">
        Weather data by{' '}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>.
      </p>
    </>
  );
}

export default function App() {
  const [page,setPage] = useState('home');
  const [query,setQuery] = useState('');
  const [browserUrl,setBrowserUrl] = useState('');
  const [notice,setNotice] = useState('');
  const [chatText,setChatText] = useState('');
  const [messages,setMessages] = useState([]);
  const [saved,setSaved] = useState([]);
  const [profileLocked,setProfileLocked] = useState(false);
  const [pin,setPin] = useState('');

  // Permanent weather area and separate search results.
  const [weatherLocation,setWeatherLocation] = useState('');
  const [savedWeatherLocation,setSavedWeatherLocation] = useState(() => {
    try {
      return localStorage.getItem('britume-weather-area') || '';
    } catch {
      return '';
    }
  });

  const [weatherData,setWeatherData] = useState(null);
  const [homeWeatherData,setHomeWeatherData] = useState(null);
  const [weatherLoading,setWeatherLoading] = useState(false);

  // Worldwide power location.
  const [powerCountry,setPowerCountry] = useState('Botswana');
  const [powerArea,setPowerArea] = useState('');
  const [savedPowerLocation,setSavedPowerLocation] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('britume-power-location') || 'null');
    } catch {
      return null;
    }
  });

  const pageInfo = useMemo(
    () => shortcuts.find(x => x.id === page),
    [page]
  );

  const doSearch = (value=query) => {
    const q = value.trim();
    if (!q) return;

    setQuery(q);

    window.open(
      `https://www.google.com/search?q=${encodeURIComponent(q)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const openSite = () => {
    let v = browserUrl.trim();
    if (!v) return;

    if (!/^https?:\/\//i.test(v)) {
      v = /^[\w.-]+\.[a-z]{2,}/i.test(v)
        ? `https://${v}`
        : `https://www.google.com/search?q=${encodeURIComponent(v)}`;
    }

    window.open(v,'_blank','noopener,noreferrer');
  };

  const show = (id) => {
    setPage(id);
    setNotice('');
  };

  const sendMessage = () => {
    if (!chatText.trim()) return;

    setMessages([
      ...messages,
      { text:chatText, from:'You' }
    ]);

    setChatText('');
    setNotice('Demo message saved on this device. Connect Supabase to enable real messaging.');
  };

  // Save the user's preferred power-information area.
  const savePowerLocation = () => {
    const country = powerCountry.trim();
    const area = powerArea.trim();

    if (!country || !area) {
      setNotice('Enter both a country and an area before saving.');
      return;
    }

    const location = { country, area };

    try {
      localStorage.setItem(
        'britume-power-location',
        JSON.stringify(location)
      );

      setSavedPowerLocation(location);
      setNotice('Your preferred power area has been saved on this device.');
    } catch {
      setNotice('Your browser could not save this location.');
    }
  };

  // Search for the selected area's official electricity information.
  const searchPowerInformation = () => {
    const country = powerCountry.trim();
    const area = powerArea.trim();

    if (!country || !area) {
      setNotice('Enter both a country and an area.');
      return;
    }

    let searchText;

    if (country.toLowerCase() === 'botswana') {
      searchText =
        'site:bpc.bw power outages electricity interruption ' + area;
    } else {
      searchText =
        country + ' official electricity provider load shedding power outage ' +
        'schedule ' + area;
    }

    window.open(
      'https://www.google.com/search?q=' + encodeURIComponent(searchText),
      '_blank',
      'noopener,noreferrer'
    );
  };

  const openPowerSource = (url) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  // Search weather for any area.
  // The permanent area changes only when the user explicitly saves it.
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
        throw new Error('Location search is temporarily unavailable.');
      }

      const geo = await geoResponse.json();

      if (!geo.results || geo.results.length === 0) {
        throw new Error('Location not found. Check the spelling and try again.');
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

      const weatherResponse = await fetch(
        'https://api.open-meteo.com/v1/forecast?' + params.toString()
      );

      if (!weatherResponse.ok) {
        throw new Error('Weather information is temporarily unavailable.');
      }

      const forecast = await weatherResponse.json();

      if (!forecast.current || !forecast.daily) {
        throw new Error('Weather information was incomplete. Please try again.');
      }

      const result = {
        place: match.name,
        admin: match.admin1,
        country: match.country,
        current: forecast.current,
        currentUnits: forecast.current_units,
        daily: forecast.daily
      };

      setWeatherData(result);

      if (updateHome) {
        setHomeWeatherData(result);
      }

      if (saveAsDefault) {
        setSavedWeatherLocation(place);
        setHomeWeatherData(result);

        try {
          localStorage.setItem('britume-weather-area', place);
        } catch {
          setNotice('Your browser could not save this area permanently.');
        }
      }

    } catch (error) {
      setNotice(error.message || 'Could not load weather. Please try again.');
    } finally {
      setWeatherLoading(false);
    }
  };

  // Automatically refresh the saved weather area when the app opens.
  useEffect(() => {
    if (savedWeatherLocation) {
      lookupWeather(savedWeatherLocation, false, true);
    }
    // Initial load only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="app-shell">

      <Header onProfile={() => show('profile')}/>

      {page === 'home' ? (
        <main className="home-page">

          <section className="search-panel neumorphic">
            <form onSubmit={e => {
              e.preventDefault();
              doSearch();
            }}>
              <Search size={21}/>

              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search anything worldwide..."
              />

              <button
                type="button"
                className="bare-icon"
                aria-label="Voice search"
                onClick={() => setNotice('Voice search will be added in a later development stage.')}
              >
                <Mic size={20}/>
              </button>

              <button className="search-submit" type="submit">
                Search
              </button>
            </form>
          </section>

          <section className="info-grid">

            <button
              className="info-tile neumorphic"
              onClick={() => show('weather')}
            >
              <NeumoIcon><CloudSun/></NeumoIcon>

              <span>
                <b>Weather</b>

                <small>
                  {savedWeatherLocation
                    ? homeWeatherData
                      ? savedWeatherLocation + ' · ' +
                        Math.round(homeWeatherData.current.temperature_2m) + '°C'
                      : savedWeatherLocation + ' · Updating…'
                    : 'Choose your permanent area'}
                </small>
              </span>

              <ChevronRight size={17}/>
            </button>

            <button
              className="info-tile neumorphic"
              onClick={() => show('power')}
            >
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
                <button
                  key={item.id}
                  className="shortcut"
                  onClick={() => show(item.id)}
                >
                  <NeumoIcon>
                    <item.icon size={23}/>
                  </NeumoIcon>

                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="world-banner">
            <img src={worldImage} alt="Illuminated digital world map"/>

            <div className="banner-overlay">
              <span>ONE WORLD. MANY POSSIBILITIES.</span>
              <h2>Discover more.<br/>Go beyond.</h2>

              <button onClick={() => show('browser')}>
                Explore the web <ExternalLink size={15}/>
              </button>
            </div>
          </section>

          <section className="discover-section">
            <div className="section-heading">
              <h2>Discover</h2>

              <button onClick={() => show('browser')}>
                Explore web <ChevronRight size={16}/>
              </button>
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
                <NeumoIcon>
                  <pageInfo.icon size={27}/>
                </NeumoIcon>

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
        <button
          className={page === 'home' ? 'active' : ''}
          onClick={() => show('home')}
        >
          <Home/><span>Home</span>
        </button>

        <button
          onClick={() => show('browser')}
          className={page === 'browser' ? 'active' : ''}
        >
          <Globe2/><span>Browser</span>
        </button>

        <button
          onClick={() => show('saved')}
          className={page === 'saved' ? 'active' : ''}
        >
          <Bookmark/><span>Saved</span>
        </button>

        <button
          onClick={() => show('settings')}
          className={page === 'settings' ? 'active' : ''}
        >
          <Settings/><span>Settings</span>
        </button>
      </nav>

      {notice && (
        <div className="toast" role="status">
          <span>{notice}</span>

          <button onClick={() => setNotice('')}>
            <X size={16}/>
          </button>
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
            <button onClick={() => setNotice('Bookmarks will be saved to your account after backend connection.')}>
              <Bookmark/>Bookmarks
            </button>

            <button onClick={() => setNotice('Browsing history will be available after browser storage is implemented.')}>
              <History/>History
            </button>

            <button onClick={() => setNotice('Downloads will be managed in a later browser release.')}>
              <Download/>Downloads
            </button>
          </div>

          {page === 'private' && (
            <div className="privacy-note">
              <ShieldCheck/>

              <div>
                <b>Private browsing</b>
                <p>
                  Private mode is selected. This prototype opens pages in
                  a separate browser tab; it does not yet provide full
                  private-session isolation.
                </p>
              </div>
            </div>
          )}

          <p className="muted">
            Websites open in a new browser tab in this web prototype.
            The Android browser experience will be developed with native
            browser components.
          </p>

        </section>
      );
    }

    if (page === 'chat') {
      return (
        <section className="content-panel neumorphic">

          <div className="empty-state">
            <MessageCircle size={35}/>
            <b>Your conversations will appear here</b>

            <p>
              Messaging accounts and real-time delivery will be connected
              through Supabase.
            </p>
          </div>

          <div className="composer">
            <input
              value={chatText}
              onChange={e => setChatText(e.target.value)}
              placeholder="Write a message..."
            />

            <button onClick={sendMessage}>
              <Send size={18}/>
            </button>
          </div>

          {messages.map((m,i) => (
            <div className="message-bubble" key={i}>
              <b>{m.from}</b>
              <p>{m.text}</p>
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

            <p>
              Browse and sell products or services globally. Seller
              accounts, listings, checkout and payments will be added
              in later stages.
            </p>

            <button
              className="primary-button"
              onClick={() => setNotice('Marketplace publishing will be enabled after backend and payment setup.')}
            >
              Start selling
            </button>
          </div>
        </section>
      );
    }

    if (page === 'create') {
      return (
        <section className="content-panel neumorphic">
          <div className="create-actions">
            <button onClick={() => setNotice('Text publishing will be implemented in the content system.')}>
              <PlusSquare/>Write a post
            </button>

            <button onClick={() => setNotice('Image upload will be connected to Supabase Storage.')}>
              <Image/>Upload image
            </button>

            <button onClick={() => setNotice('Video upload will be connected to Supabase Storage.')}>
              <Video/>Upload video
            </button>
          </div>

          <p className="muted">
            Create and publish content for the BRITUME WORLD community.
          </p>
        </section>
      );
    }

    if (page === 'reels') {
      return (
        <section className="content-panel neumorphic">
          <div className="empty-state">
            <Clapperboard size={35}/>
            <b>BRITUME Reels</b>

            <p>
              Short videos will appear here when video feeds and uploads
              are implemented.
            </p>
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
                This area refreshes automatically when you open BRITUME WORLD.
              </small>

              <button
                className="primary-button"
                onClick={() => lookupWeather(savedWeatherLocation, false, true)}
                disabled={weatherLoading}
              >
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

            <button
              onClick={() => lookupWeather(weatherLocation)}
              disabled={weatherLoading}
            >
              {weatherLoading ? 'Loading…' : 'Find'}
            </button>
          </div>

          {weatherLoading && (
            <p className="weather-status">Finding live weather…</p>
          )}

          {weatherData && (
            <>
              <div className="weather-search-result-heading">
                <h3>Weather search result</h3>

                <button
                  className="primary-button"
                  onClick={() => lookupWeather(weatherLocation, true, true)}
                  disabled={weatherLoading}
                >
                  Use this as my permanent area
                </button>
              </div>

              <WeatherDetails data={weatherData}/>
            </>
          )}

          {!weatherData && !weatherLoading && (
            <p className="muted">
              Search for any city or town to see current conditions
              and the next 7 days. Searching another area does not
              change your permanent area.
            </p>
          )}

        </section>
      );
    }

    if (page === 'power') {
      return (
        <section className="content-panel neumorphic">

          <div className="page-title">
            <Zap/>

            <div>
              <h1>Power & load-shedding</h1>
              <p>
                Electricity schedules, planned interruptions and outage
                notices worldwide.
              </p>
            </div>
          </div>

          {savedPowerLocation && (
            <div className="saved-weather-area">
              <b>Your saved power area</b>
              <p>
                {savedPowerLocation.area}, {savedPowerLocation.country}
              </p>

              <small>
                Your preferred area is saved on this device for quicker access.
              </small>

              <button
                className="primary-button"
                onClick={() => {
                  setPowerCountry(savedPowerLocation.country);
                  setPowerArea(savedPowerLocation.area);
                }}
              >
                Use saved area
              </button>
            </div>
          )}

          <h3 className="forecast-heading">Choose a country</h3>

          <div className="browser-address">
            <Globe2/>

            <input
              value={powerCountry}
              onChange={e => setPowerCountry(e.target.value)}
              placeholder="Enter a country"
            />
          </div>

          <h3 className="forecast-heading">Enter your area</h3>

          <div className="browser-address">
            <MapPin/>

            <input
              value={powerArea}
              onChange={e => setPowerArea(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchPowerInformation()}
              placeholder="City, town, suburb, ward or area"
            />

            <button onClick={searchPowerInformation}>
              Find
            </button>
          </div>

          <div className="browser-tools">
            <button onClick={savePowerLocation}>
              <Bookmark/>Save this area
            </button>

            <button onClick={searchPowerInformation}>
              <Search/>Search official notices
            </button>
          </div>

          <div className="privacy-note">
            <ShieldCheck/>

            <div>
              <b>Verified power status</b>

              <p>
                BRITUME will only show “No load-shedding today” when a
                current, reliable electricity-provider source confirms it.
                A missing or delayed notice is not proof that power is
                uninterrupted.
              </p>
            </div>
          </div>

          {powerCountry.trim().toLowerCase() === 'botswana' && (
            <>
              <h3 className="forecast-heading">
                Botswana — official BPC information
              </h3>

              <div className="browser-tools">
                <button
                  onClick={() => openPowerSource('https://www.bpc.bw/power-outages/')}
                >
                  <Zap/>BPC power outages
                </button>

                <button
                  onClick={() => openPowerSource('https://www.bpc.bw/subscriptions/')}
                >
                  <MessageCircle/>Free BPC SMS alerts
                </button>

                <button
                  onClick={() => openPowerSource('https://www.bpc.bw/contact-us/')}
                >
                  <ExternalLink/>BPC contacts
                </button>
              </div>

              <p className="muted">
                BPC publishes outage notices and lets customers subscribe
                to SMS alerts for a selected city and area. Check the notice
                date and time because older notices may remain visible.
              </p>
            </>
          )}

          <h3 className="forecast-heading">
            Information displayed for each area
          </h3>

          <div className="browser-tools">
            <button onClick={searchPowerInformation}>
              <Zap/>Today's load-shedding status
            </button>

            <button onClick={searchPowerInformation}>
              <History/>Schedules and interruption times
            </button>

            <button onClick={searchPowerInformation}>
              <MapPin/>Affected areas
            </button>

            <button onClick={searchPowerInformation}>
              <ExternalLink/>Provider notices and contacts
            </button>
          </div>

          <p className="muted">
            The current version searches for published provider information.
            In-app live schedules, stages, affected areas and restoration
            estimates require verified data connections for each electricity
            provider. We will connect these country by country.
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

            <p>
              Sign-in, profile details and account management will be
              connected to Supabase.
            </p>
          </div>
        </section>
      );
    }

    if (page === 'settings') {
      return (
        <section className="content-panel neumorphic">

          <h1>Settings & security</h1>

          <button
            className="setting-row"
            onClick={() => setProfileLocked(!profileLocked)}
          >
            <LockKeyhole/>

            <span>
              <b>App lock</b>
              <small>Protect BRITUME WORLD with a PIN or biometrics</small>
            </span>

            <span className="setting-state">
              {profileLocked ? 'On' : 'Off'}
            </span>
          </button>

          {profileLocked && (
            <div className="pin-box">
              <label>Set a demo PIN</label>

              <input
                value={pin}
                onChange={e => setPin(
                  e.target.value.replace(/\D/g,'').slice(0,6)
                )}
                type="password"
                inputMode="numeric"
                placeholder="Enter 4–6 digits"
              />

              <small>
                Demo only. Secure device authentication will be
                implemented in the Android build.
              </small>
            </div>
          )}

          <button
            className="setting-row"
            onClick={() => show('private')}
          >
            <ShieldCheck/>

            <span>
              <b>Private browsing</b>
              <small>Open a private browsing session</small>
            </span>

            <ChevronRight/>
          </button>

          <button
            className="setting-row"
            onClick={() => {
              try {
                localStorage.removeItem('britume-weather-area');
              } catch {}

              setSavedWeatherLocation('');
              setHomeWeatherData(null);
              setWeatherData(null);
              setWeatherLocation('');
              setNotice('Permanent weather area cleared.');
            }}
          >
            <CloudSun/>

            <span>
              <b>Clear permanent weather area</b>
              <small>Remove your saved weather location from this device</small>
            </span>

            <ChevronRight/>
          </button>

          <button
            className="setting-row"
            onClick={() => {
              try {
                localStorage.removeItem('britume-power-location');
              } catch {}

              setSavedPowerLocation(null);
              setPowerCountry('Botswana');
              setPowerArea('');
              setNotice('Saved power area cleared.');
            }}
          >
            <Zap/>

            <span>
              <b>Clear saved power area</b>
              <small>Remove your saved electricity-information location</small>
            </span>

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

            <p>
              Bookmark storage will be added with the browser
              and account services.
            </p>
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
