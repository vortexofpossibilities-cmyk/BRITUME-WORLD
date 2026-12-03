import React, { useMemo, useState } from 'react';
import { Search, Mic, UserCircle, MessageCircle, ShoppingBag, PlusSquare, Clapperboard, Globe2, LockKeyhole, CloudSun, Zap, Menu, Home, Compass, Bookmark, Settings, ShieldCheck, ArrowLeft, ExternalLink, X, Send, Image, Video, MapPin, ChevronRight, Eye, EyeOff, Download, History, Star } from 'lucide-react';
import worldImage from './assets/world-globe.jpg';

const shortcuts = [
  { id:'chat', label:'Chat', icon:MessageCircle, detail:'Connect and communicate with people.' },
  { id:'sell', label:'Sell', icon:ShoppingBag, detail:'Discover products and services from sellers around the world.' },
  { id:'create', label:'Create', icon:PlusSquare, detail:'Create and publish your own content.' },
  { id:'reels', label:'Reels', icon:Clapperboard, detail:'Explore short-form videos.' },
  { id:'browser', label:'Browser', icon:Globe2, detail:'Visit websites across the internet.' },
  { id:'private', label:'Private', icon:LockKeyhole, detail:'Browse privately without saving local browsing history.' },
];

function NeumoIcon({ children, className='' }) { return <span className={`neumo-icon ${className}`}>{children}</span>; }
function Header({ onProfile }) { return <header className="topbar"><div className="brand"><span className="brand-mark">B</span><div><strong>BRITUME WORLD</strong><small>Brilliance of Possibilities</small></div></div><button className="icon-button" aria-label="Profile" onClick={onProfile}><UserCircle size={25}/></button></header>; }

export default function App(){
  const [page,setPage]=useState('home');
  const [query,setQuery]=useState('');
  const [browserUrl,setBrowserUrl]=useState('');
  const [privateMode,setPrivateMode]=useState(false);
  const [notice,setNotice]=useState('');
  const [chatText,setChatText]=useState('');
  const [messages,setMessages]=useState([]);
  const [saved,setSaved]=useState([]);
  const [profileLocked,setProfileLocked]=useState(false);
  const [pin,setPin]=useState('');
  const pageInfo=useMemo(()=>shortcuts.find(x=>x.id===page),[page]);

  const doSearch=(value=query)=>{const q=value.trim(); if(!q)return; setQuery(q); window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`,'_blank','noopener,noreferrer');};
  const openSite=()=>{let v=browserUrl.trim();if(!v)return;if(!/^https?:\/\//i.test(v)){v=/^[\w.-]+\.[a-z]{2,}/i.test(v)?`https://${v}`:`https://www.google.com/search?q=${encodeURIComponent(v)}`;}window.open(v,'_blank','noopener,noreferrer');};
  const show=(id)=>{setPage(id);setNotice('');};
  const sendMessage=()=>{if(!chatText.trim())return;setMessages([...messages,{text:chatText,from:'You'}]);setChatText('');setNotice('Demo message saved on this device. Connect Supabase to enable real messaging.');};

  return <div className="app-shell">
    <Header onProfile={()=>show('profile')}/>
    {page==='home' ? <main className="home-page">
      <section className="search-panel neumorphic"><form onSubmit={e=>{e.preventDefault();doSearch();}}><Search size={21}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search anything worldwide..."/><button type="button" className="bare-icon" aria-label="Voice search" onClick={()=>setNotice('Voice search will be added in a later development stage.')}><Mic size={20}/></button><button className="search-submit" type="submit">Search</button></form></section>
      <section className="info-grid">
        <button className="info-tile neumorphic" onClick={()=>show('weather')}><NeumoIcon><CloudSun/></NeumoIcon><span><b>Weather</b><small>Choose any location</small></span><ChevronRight size={17}/></button>
        <button className="info-tile neumorphic" onClick={()=>show('power')}><NeumoIcon><Zap/></NeumoIcon><span><b>Load-shedding</b><small>Country and city schedules</small></span><ChevronRight size={17}/></button>
      </section>
      <section className="shortcut-section"><div className="section-heading"><h2>Explore BRITUME WORLD</h2><span>6 services</span></div><div className="shortcut-row">{shortcuts.map(item=><button key={item.id} className="shortcut" onClick={()=>show(item.id)}><NeumoIcon><item.icon size={23}/></NeumoIcon><span>{item.label}</span></button>)}</div></section>
      <section className="world-banner"><img src={worldImage} alt="Illuminated digital world map"/><div className="banner-overlay"><span>ONE WORLD. MANY POSSIBILITIES.</span><h2>Discover more.<br/>Go beyond.</h2><button onClick={()=>show('browser')}>Explore the web <ExternalLink size={15}/></button></div></section>
      <section className="discover-section"><div className="section-heading"><h2>Discover</h2><button onClick={()=>show('browser')}>Explore web <ChevronRight size={16}/></button></div><div className="discover-card neumorphic"><Compass size={23}/><div><b>Your world starts here</b><p>Search the web, visit websites and explore new ideas.</p></div></div></section>
    </main> : <main className="subpage">
      <button className="back-button" onClick={()=>show('home')}><ArrowLeft size={18}/> Home</button>
      {pageInfo ? <><div className="page-title"><NeumoIcon><pageInfo.icon size={27}/></NeumoIcon><div><h1>{pageInfo.label}</h1><p>{pageInfo.detail}</p></div></div>{renderFeature()}</> : renderSpecial()}
    </main>}
    <nav className="bottom-nav"><button className={page==='home'?'active':''} onClick={()=>show('home')}><Home/><span>Home</span></button><button onClick={()=>show('browser')} className={page==='browser'?'active':''}><Globe2/><span>Browser</span></button><button onClick={()=>show('saved')} className={page==='saved'?'active':''}><Bookmark/><span>Saved</span></button><button onClick={()=>show('settings')} className={page==='settings'?'active':''}><Settings/><span>Settings</span></button></nav>
    {notice&&<div className="toast" role="status"><span>{notice}</span><button onClick={()=>setNotice('')}><X size={16}/></button></div>}
  </div>;

  function renderFeature(){
    if(page==='browser'||page==='private')return <section className="content-panel neumorphic"><div className="browser-address"><Globe2 size={19}/><input value={browserUrl} onChange={e=>setBrowserUrl(e.target.value)} onKeyDown={e=>e.key==='Enter'&&openSite()} placeholder="Enter a website or search the web"/><button onClick={openSite}>Go</button></div><div className="browser-tools"><button onClick={()=>setNotice('Bookmarks will be saved to your account after backend connection.')}><Bookmark/>Bookmarks</button><button onClick={()=>setNotice('Browsing history will be available after browser storage is implemented.')}><History/>History</button><button onClick={()=>setNotice('Downloads will be managed in a later browser release.')}><Download/>Downloads</button></div>{page==='private'&&<div className="privacy-note"><ShieldCheck/><div><b>Private browsing</b><p>Private mode is selected. This prototype opens pages in a separate browser tab; it does not yet provide full private-session isolation.</p></div></div>}<p className="muted">Websites open in a new browser tab in this web prototype. The Android browser experience will be developed with native browser components.</p></section>;
    if(page==='chat')return <section className="content-panel neumorphic"><div className="empty-state"><MessageCircle size={35}/><b>Your conversations will appear here</b><p>Messaging accounts and real-time delivery will be connected through Supabase.</p></div><div className="composer"><input value={chatText} onChange={e=>setChatText(e.target.value)} placeholder="Write a message..."/><button onClick={sendMessage}><Send size={18}/></button></div>{messages.map((m,i)=><div className="message-bubble" key={i}><b>{m.from}</b><p>{m.text}</p></div>)}</section>;
    if(page==='sell')return <section className="content-panel neumorphic"><div className="empty-state"><ShoppingBag size={35}/><b>BRITUME Marketplace</b><p>Browse and sell products or services globally. Seller accounts, listings, checkout and payments will be added in later stages.</p><button className="primary-button" onClick={()=>setNotice('Marketplace publishing will be enabled after backend and payment setup.')}>Start selling</button></div></section>;
    if(page==='create')return <section className="content-panel neumorphic"><div className="create-actions"><button onClick={()=>setNotice('Text publishing will be implemented in the content system.')}><PlusSquare/>Write a post</button><button onClick={()=>setNotice('Image upload will be connected to Supabase Storage.')}><Image/>Upload image</button><button onClick={()=>setNotice('Video upload will be connected to Supabase Storage.')}><Video/>Upload video</button></div><p className="muted">Create and publish content for the BRITUME WORLD community.</p></section>;
    if(page==='reels')return <section className="content-panel neumorphic"><div className="empty-state"><Clapperboard size={35}/><b>BRITUME Reels</b><p>Short videos will appear here when video feeds and uploads are implemented.</p></div></section>;
    return null;
  }
  function renderSpecial(){
    if(page==='weather')return <section className="content-panel neumorphic"><div className="page-title"><CloudSun/><div><h1>Weather</h1><p>Choose a location to check conditions.</p></div></div><div className="browser-address"><MapPin/><input placeholder="Enter a country, city or town"/><button onClick={()=>setNotice('Live weather requires a weather data provider. We will connect one during the services stage.')}>Find</button></div><p className="muted">Live weather, forecasts and saved locations will be connected to a weather data provider.</p></section>;
    if(page==='power')return <section className="content-panel neumorphic"><div className="page-title"><Zap/><div><h1>Load-shedding</h1><p>Electricity schedule information by location.</p></div></div><div className="browser-address"><MapPin/><input placeholder="Country, city or electricity provider"/><button onClick={()=>setNotice('Load-shedding data depends on reliable local utility feeds. We will connect supported sources.')}>Find</button></div><p className="muted">Schedules will only be shown for locations with a reliable data source. Unavailable information will be clearly identified.</p></section>;
    if(page==='profile')return <section className="content-panel neumorphic"><div className="empty-state"><UserCircle size={38}/><b>Your BRITUME profile</b><p>Sign-in, profile details and account management will be connected to Supabase.</p></div></section>;
    if(page==='settings')return <section className="content-panel neumorphic"><h1>Settings & security</h1><button className="setting-row" onClick={()=>setProfileLocked(!profileLocked)}><LockKeyhole/><span><b>App lock</b><small>Protect BRITUME WORLD with a PIN or biometrics</small></span><span className="setting-state">{profileLocked?'On':'Off'}</span></button>{profileLocked&&<div className="pin-box"><label>Set a demo PIN</label><input value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,'').slice(0,6))} type="password" inputMode="numeric" placeholder="Enter 4–6 digits"/><small>Demo only. Secure device authentication will be implemented in the Android build.</small></div>}<button className="setting-row" onClick={()=>show('private')}><ShieldCheck/><span><b>Private browsing</b><small>Open a private browsing session</small></span><ChevronRight/></button></section>;
    if(page==='saved')return <section className="content-panel neumorphic"><h1>Saved items</h1><div className="empty-state"><Bookmark size={35}/><b>Your saved pages will appear here</b><p>Bookmark storage will be added with the browser and account services.</p></div></section>;
    return <section className="content-panel neumorphic"><h1>{page}</h1></section>;
  }
}
