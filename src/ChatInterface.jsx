import React, { useMemo, useState } from 'react';
import {
  Search, MessageCircle, Users, Radio, UserPlus, Plus, Send, Phone,
  MoreHorizontal, LockKeyhole, Globe2, ShieldCheck, ArrowLeft,
  Mic, MicOff, Headphones, Settings, ChevronRight, X
} from 'lucide-react';
import './ChatInterface.css';

const peopleSeed = [
  { id: 'u1', name: 'Amara K.', username: '@amara_k', status: 'Online', initials: 'AK', color: 'coral' },
  { id: 'u2', name: 'Kabelo M.', username: '@kabelo', status: 'Active recently', initials: 'KM', color: 'blue' },
  { id: 'u3', name: 'Lerato P.', username: '@lerato_p', status: 'Online', initials: 'LP', color: 'violet' },
  { id: 'u4', name: 'Neo T.', username: '@neo_t', status: 'Away', initials: 'NT', color: 'mint' }
];

const initialChats = [
  { id: 'c1', person: peopleSeed[0], preview: 'That sounds like a good plan.', time: 'Now', messages: [{ from: 'them', text: 'Have you seen the new community page?', time: '10:42' }, { from: 'you', text: 'Not yet. I will check it out.', time: '10:44' }, { from: 'them', text: 'That sounds like a good plan.', time: '10:45' }] },
  { id: 'c2', person: peopleSeed[1], preview: 'Send me the details when ready.', time: 'Yesterday', messages: [{ from: 'them', text: 'Send me the details when ready.', time: 'Yesterday' }] },
  { id: 'c3', person: peopleSeed[2], preview: 'Thank you!', time: 'Mon', messages: [{ from: 'them', text: 'Thank you!', time: 'Monday' }] }
];
const initialGroups = [
  { id: 'g1', name: 'BRITUME Creators', type: 'Public', members: 128, description: 'Ideas, projects and creative collaboration.' },
  { id: 'g2', name: 'Botswana Community', type: 'Private', members: 34, description: 'A private space for community conversations.' }
];

function Avatar({ person, small = false }) {
  return <span className={`chat-avatar ${person?.color || 'blue'} ${small ? 'small' : ''}`}>{person?.initials || 'B'}</span>;
}

export default function ChatInterface() {
  const [section, setSection] = useState('chats');
  const [search, setSearch] = useState('');
  const [chats, setChats] = useState(initialChats);
  const [activeChat, setActiveChat] = useState('c1');
  const [draft, setDraft] = useState('');
  const [groups, setGroups] = useState(initialGroups);
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupType, setGroupType] = useState('Public');
  const [joinMode, setJoinMode] = useState('Approval required');
  const [roomActive, setRoomActive] = useState(false);
  const [muted, setMuted] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const [messageAccess, setMessageAccess] = useState('Friends');
  const [chatAccess, setChatAccess] = useState('Open');
  const [notice, setNotice] = useState('Interface preview — messages and calls are not connected yet.');

  const currentChat = chats.find(chat => chat.id === activeChat);
  const filteredChats = useMemo(() => chats.filter(chat => `${chat.person.name} ${chat.person.username}`.toLowerCase().includes(search.toLowerCase())), [chats, search]);
  const filteredPeople = useMemo(() => peopleSeed.filter(person => `${person.name} ${person.username}`.toLowerCase().includes(search.toLowerCase())), [search]);

  const startChat = person => {
    let target = chats.find(chat => chat.person.id === person.id);
    if (!target) {
      target = { id: `c${Date.now()}`, person, preview: 'Start a conversation', time: 'Now', messages: [] };
      setChats(old => [target, ...old]);
    }
    setActiveChat(target.id);
    setSection('chats');
    setSearch('');
    setNotice('Demo conversation opened. Connect Supabase to send real messages.');
  };

  const sendDemoMessage = event => {
    event.preventDefault();
    if (!draft.trim() || !currentChat) return;
    const message = { from: 'you', text: draft.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setChats(old => old.map(chat => chat.id === currentChat.id ? { ...chat, preview: message.text, time: 'Now', messages: [...chat.messages, message] } : chat));
    setDraft('');
    setNotice('Preview message added on this screen only.');
  };

  const createGroup = event => {
    event.preventDefault();
    if (!groupName.trim()) return;
    setGroups(old => [{ id: `g${Date.now()}`, name: groupName.trim(), type: groupType, members: 1, description: `${joinMode} · New group` }, ...old]);
    setGroupName('');
    setShowCreateGroup(false);
    setSection('groups');
    setNotice('Group preview created. It has not been saved to Supabase.');
  };

  const navItems = [
    { id: 'chats', label: 'Chats', icon: MessageCircle },
    { id: 'people', label: 'People', icon: Users },
    { id: 'groups', label: 'Groups', icon: UserPlus },
    { id: 'voice', label: 'Voice rooms', icon: Radio }
  ];

  return <section className="chat-workspace">
    <div className="chat-heading-row">
      <div><span className="chat-kicker">BRITUME CONNECTIONS</span><h2>Chats</h2><p>Talk privately, build communities and meet people.</p></div>
      <button className="chat-icon-button" onClick={() => setShowSettings(v => !v)} aria-label="Chat settings"><Settings size={19} /></button>
    </div>

    <div className="chat-nav-tabs">
      {navItems.map(item => { const Icon = item.icon; return <button key={item.id} className={section === item.id ? 'selected' : ''} onClick={() => { setSection(item.id); setSearch(''); }}><Icon size={17} /><span>{item.label}</span></button>; })}
    </div>

    {showSettings && <div className="chat-settings-panel">
      <div className="chat-panel-title"><div><b>Chat privacy</b><small>Choose how people can contact you</small></div><button className="chat-close" onClick={() => setShowSettings(false)}><X size={17} /></button></div>
      <label>Who can message you?<select value={messageAccess} onChange={e => setMessageAccess(e.target.value)}><option>Everyone</option><option>Friends</option><option>Requests</option><option>Nobody</option></select></label>
      <label>Chat availability<select value={chatAccess} onChange={e => setChatAccess(e.target.value)}><option>Open</option><option>Closed</option></select></label>
      <p className="chat-hint"><ShieldCheck size={14} /> These are interface settings only until the account backend is connected.</p>
    </div>}

    {section === 'chats' && <div className="chat-content-grid">
      <aside className={`chat-list-pane ${currentChat ? 'has-selection' : ''}`}>
        <div className="chat-search"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search conversations" /></div>
        <div className="chat-list-caption">RECENT CONVERSATIONS</div>
        {filteredChats.length ? filteredChats.map(chat => <button key={chat.id} className={`chat-list-item ${activeChat === chat.id ? 'active' : ''}`} onClick={() => setActiveChat(chat.id)}>
          <Avatar person={chat.person} /><span className="chat-list-copy"><b>{chat.person.name}</b><small>{chat.preview}</small></span><span className="chat-list-meta"><small>{chat.time}</small></span>
        </button>) : <div className="chat-empty-small">No conversations found.</div>}
        <button className="chat-new-chat" onClick={() => setSection('people')}><Plus size={16} /> Start a new chat</button>
      </aside>
      <div className="chat-conversation-pane">
        {currentChat ? <>
          <div className="conversation-header"><button className="chat-back-mobile" onClick={() => setActiveChat('')}><ArrowLeft size={18} /></button><Avatar person={currentChat.person} small /><div className="conversation-person"><b>{currentChat.person.name}</b><small><i /> {currentChat.person.status}</small></div><div className="conversation-actions"><button title="Voice room" onClick={() => { setSection('voice'); setNotice('Voice room preview. WebRTC is not connected.'); }}><Phone size={18} /></button><button title="More options" onClick={() => setNotice('Block and report actions will be connected to moderation controls.')}><MoreHorizontal size={19} /></button></div></div>
          <div className="conversation-history"><div className="conversation-date">TODAY</div>{currentChat.messages.map((message, index) => <div key={index} className={`chat-message ${message.from === 'you' ? 'mine' : ''}`}><p>{message.text}</p><small>{message.time}</small></div>)}{currentChat.messages.length === 0 && <div className="chat-first-message"><MessageCircle size={25} /><b>Start the conversation</b><span>Send a message to {currentChat.person.name}.</span></div>}</div>
          <form className="chat-compose" onSubmit={sendDemoMessage}><input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Write a message..." aria-label="Message" /><button type="submit" disabled={!draft.trim()} aria-label="Send message"><Send size={18} /></button></form>
          <p className="chat-no-voice-note">Text messages only in this preview. Voice notes and recordings are not included.</p>
        </> : <div className="chat-select-empty"><MessageCircle size={34} /><b>Select a conversation</b><span>Choose a chat or find someone new.</span><button onClick={() => setSection('people')}>Find people</button></div>}
      </div>
    </div>}

    {section === 'people' && <div className="chat-section-panel">
      <div className="chat-section-toolbar"><div><b>Find people</b><small>Discover people on BRITUME WORLD</small></div><div className="chat-search"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name or username" /></div></div>
      <div className="chat-people-grid">{filteredPeople.map(person => <article className="chat-person-card" key={person.id}><Avatar person={person} /><b>{person.name}</b><small>{person.username}</small><span className="person-status"><i />{person.status}</span><button onClick={() => startChat(person)}><MessageCircle size={15} /> Message</button></article>)}{!filteredPeople.length && <p className="chat-hint">No people match that search.</p>}</div>
    </div>}

    {section === 'groups' && <div className="chat-section-panel">
      <div className="chat-section-toolbar"><div><b>Your groups</b><small>Public communities and private spaces</small></div><button className="chat-primary-button" onClick={() => setShowCreateGroup(true)}><Plus size={16} /> Create group</button></div>
      <div className="chat-group-list">{groups.map(group => <article className="chat-group-card" key={group.id}><span className="chat-group-icon">{group.type === 'Private' ? <LockKeyhole size={21} /> : <Globe2 size={21} />}</span><div className="chat-group-copy"><b>{group.name}</b><small>{group.description}</small><span>{group.members} members · {group.type} group</span></div><button onClick={() => setNotice(group.type === 'Private' ? 'Private group details will be restricted to members by the backend.' : 'Group preview opened. Group messaging will be connected later.')}>{group.type === 'Private' ? 'View' : 'Open'} <ChevronRight size={15} /></button></article>)}</div>
      {showCreateGroup && <div className="chat-modal-backdrop"><form className="chat-create-modal" onSubmit={createGroup}><div className="chat-panel-title"><div><b>Create a group</b><small>Verified email will be required when connected.</small></div><button type="button" className="chat-close" onClick={() => setShowCreateGroup(false)}><X size={18} /></button></div><label>Group name<input value={groupName} onChange={e => setGroupName(e.target.value)} placeholder="Enter group name" required maxLength={60} /></label><label>Group visibility<select value={groupType} onChange={e => setGroupType(e.target.value)}><option>Public</option><option>Private</option></select></label><label>Who can join?<select value={joinMode} onChange={e => setJoinMode(e.target.value)}><option>Approval required</option><option>Members can invite</option><option>Anyone can join</option></select></label><p className="chat-hint"><LockKeyhole size={14} /> Private groups and their content will be hidden from non-members.</p><button className="chat-primary-button" type="submit">Create group preview</button></form></div>}
    </div>}

    {section === 'voice' && <div className="chat-section-panel voice-room-panel">
      <div className="voice-room-intro"><span className="voice-room-symbol"><Radio size={28} /></span><span className="chat-kicker">LIVE AUDIO · NO RECORDINGS</span><h3>Voice rooms</h3><p>Join a live conversation or start a room with your community.</p></div>
      <div className="voice-room-card"><div><span className="live-dot" /> {roomActive ? 'YOUR ROOM IS ACTIVE' : 'READY WHEN YOU ARE'}</div><h3>{roomActive ? 'BRITUME Live Room' : 'Start a voice room'}</h3><p>{roomActive ? 'Local interface preview only. No audio is being transmitted.' : 'Create a space for live conversations. Audio is not recorded or saved as voice notes.'}</p>{roomActive && <div className="voice-participant"><Avatar person={{ initials: 'YO', color: 'blue' }} small /><span><b>You</b><small>Host · {muted ? 'Muted' : 'Unmuted'}</small></span><Headphones size={18} /></div>}<div className="voice-controls"><button className="chat-primary-button" onClick={() => setRoomActive(v => !v)}>{roomActive ? 'Leave room' : 'Start a room'}</button>{roomActive && <button className="voice-mute-button" onClick={() => setMuted(v => !v)}>{muted ? <MicOff size={17} /> : <Mic size={17} />}{muted ? 'Unmute' : 'Mute'}</button>}</div></div>
      <p className="chat-hint"><ShieldCheck size={14} /> Live audio requires WebRTC and is not active in this interface-only stage.</p>
    </div>}

    {notice && <div className="chat-preview-notice"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Dismiss notice"><X size={15} /></button></div>}
  </section>;
}
