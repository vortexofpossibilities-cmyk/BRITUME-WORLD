
import React, { useMemo, useState } from "react";
import "./ChatInterface.css";

const tabs = ["Chats", "People", "Requests", "Groups", "Notifications", "Voice"];

export default function ChatInterface() {
  const [tab, setTab] = useState("Chats");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [activeChat, setActiveChat] = useState(null);
  const [messages, setMessages] = useState({});
  const [requests, setRequests] = useState([]);
  const [groups, setGroups] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [people] = useState([]);
  const [chats] = useState([]);

  const filteredPeople = useMemo(
    () => people.filter(p =>
      (p.name || "").toLowerCase().includes(search.toLowerCase())
    ), [people, search]
  );

  function sendMessage() {
    if (!message.trim() || !activeChat) return;
    setMessages(old => ({
      ...old,
      [activeChat.id]: [
        ...(old[activeChat.id] || []),
        { id: Date.now(), text: message.trim(), mine: true }
      ]
    }));
    setMessage("");
  }

  function createGroup() {
    const name = window.prompt("Enter group name");
    if (!name?.trim()) return;
    const privacy = window.confirm(
      "Make this a private group? Choose Cancel for public."
    ) ? "Private" : "Public";
    setGroups(old => [...old, {
      id: Date.now(), name: name.trim(), privacy
    }]);
  }

  function respondToRequest(id, accepted) {
    setRequests(old => old.filter(r => r.id !== id));
    setNotifications(old => [{
      id: Date.now(),
      text: accepted ? "Friend request accepted." : "Friend request declined."
    }, ...old]);
  }

  return (
    <main className="bw-chat">
      <header className="bw-chat-head">
        <div>
          <small>BRITUME WORLD</small>
          <h2>Messages</h2>
          <p>Connect with people and communities.</p>
        </div>
      </header>

      <nav className="bw-chat-tabs">
        {tabs.map(item => (
          <button
            key={item}
            className={tab === item ? "selected" : ""}
            onClick={() => setTab(item)}
          >
            {item}
            {item === "Requests" && requests.length > 0
              ? ` (${requests.length})` : ""}
          </button>
        ))}
      </nav>

      {["Chats", "People", "Groups"].includes(tab) && (
        <input
          className="bw-chat-search"
          placeholder={`Search ${tab.toLowerCase()}...`}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      )}

      {tab === "Chats" && (
        <section className="bw-chat-layout">
          <div className="bw-chat-list">
            {chats.filter(c =>
              (c.name || "").toLowerCase().includes(search.toLowerCase())
            ).map(chat => (
              <button
                key={chat.id}
                className="bw-chat-person"
                onClick={() => setActiveChat(chat)}
              >
                <span className="bw-avatar">
                  {(chat.name || "?").charAt(0)}
                </span>
                <span>
                  <b>{chat.name}</b>
                  <small>{chat.lastMessage || "Open conversation"}</small>
                </span>
              </button>
            ))}
            {chats.length === 0 && (
              <p className="bw-empty">
                Your conversations will appear here when connected.
              </p>
            )}
          </div>

          <div className="bw-conversation">
            {activeChat ? (
              <>
                <h3>{activeChat.name}</h3>
                <div className="bw-message-area">
                  {(messages[activeChat.id] || []).map(m => (
                    <p key={m.id} className={m.mine ? "mine" : "theirs"}>
                      {m.text}
                    </p>
                  ))}
                </div>
                <div className="bw-compose">
                  <input
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && sendMessage()}
                    placeholder="Write a message..."
                  />
                  <button onClick={sendMessage}>Send</button>
                </div>
              </>
            ) : (
              <div className="bw-empty">
                <h3>Your conversations</h3>
                <p>Select a conversation to view messages.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {tab === "People" && (
        <section className="bw-panel">
          <h3>Find people</h3>
          {filteredPeople.map(person => (
            <div className="bw-item" key={person.id}>
              <span className="bw-avatar">
                {(person.name || "?").charAt(0)}
              </span>
              <b>{person.name}</b>
              <button onClick={() => {
                setNotifications(old => [{
                  id: Date.now(),
                  text: `Friend request sent to ${person.name}.`
                }, ...old]);
              }}>Add friend</button>
            </div>
          ))}
          {filteredPeople.length === 0 &&
            <p className="bw-empty">
              People search will show registered BRITUME members after database connection.
            </p>}
        </section>
      )}

      {tab === "Requests" && (
        <section className="bw-panel">
          <h3>Friend requests</h3>
          {requests.map(r => (
            <div className="bw-item" key={r.id}>
              <b>{r.name}</b>
              <button onClick={() => respondToRequest(r.id, true)}>Accept</button>
              <button className="secondary"
                onClick={() => respondToRequest(r.id, false)}>Decline</button>
            </div>
          ))}
          {requests.length === 0 &&
            <p className="bw-empty">No pending friend requests.</p>}
        </section>
      )}

      {tab === "Groups" && (
        <section className="bw-panel">
          <div className="bw-section-heading">
            <h3>Groups</h3>
            <button onClick={createGroup}>Create group</button>
          </div>
          {groups.map(g => (
            <div className="bw-item" key={g.id}>
              <span className="bw-avatar">G</span>
              <b>{g.name}</b>
              <small>{g.privacy}</small>
            </div>
          ))}
          {groups.length === 0 &&
            <p className="bw-empty">Your groups will appear here.</p>}
        </section>
      )}

      {tab === "Notifications" && (
        <section className="bw-panel">
          <h3>Notifications</h3>
          {notifications.map(n => (
            <p className="bw-notification" key={n.id}>{n.text}</p>
          ))}
          {notifications.length === 0 &&
            <p className="bw-empty">No new notifications.</p>}
        </section>
      )}

      {tab === "Voice" && (
        <section className="bw-panel">
          <h3>Live voice rooms</h3>
          <p className="bw-empty">
            Voice rooms are live-only. No voice recordings or voice notes.
            Live audio connection still needs WebRTC setup.
          </p>
          <button onClick={() =>
            alert("Live voice connection needs to be connected.")
          }>Create voice room</button>
        </section>
      )}
    </main>
  );
}
