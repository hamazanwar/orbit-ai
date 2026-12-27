import { useMemo } from "react";

function OrbitMark() {
  return (
    <svg className="orbit-mark" viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="22" cy="22" r="5" fill="currentColor" />
      <ellipse cx="22" cy="22" rx="17" ry="8" fill="none" stroke="currentColor" strokeWidth="2.2" transform="rotate(-35 22 22)" />
      <circle cx="35.8" cy="12.3" r="3.1" fill="currentColor" />
    </svg>
  );
}

function Sidebar({ chats, activeChatId, onNewChat, onSelectChat, user, onLogout, loadingHistory }) {
  const grouped = useMemo(() => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
    const groups = { Today: [], Yesterday: [], Earlier: [] };
    chats.forEach((chat) => {
      const date = new Date(chat.lastMessageAt || chat.updatedAt || chat.createdAt);
      const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      if (day >= today) groups.Today.push(chat);
      else if (day >= yesterday) groups.Yesterday.push(chat);
      else groups.Earlier.push(chat);
    });
    return groups;
  }, [chats]);

  return (
    <aside className="sidebar">
      <div className="sidebar-brand"><span className="brand-icon"><OrbitMark /></span><span>orbit</span></div>
      <button className="new-chat-button" onClick={onNewChat}><span>＋</span> New chat</button>
      <div className="sidebar-section history-section">
        <p className="sidebar-label">YOUR CHATS</p>
        {loadingHistory ? <p className="empty-history">Loading conversations…</p> : null}
        {!loadingHistory && chats.length === 0 ? <p className="empty-history">Your conversations will appear here.</p> : null}
        {Object.entries(grouped).map(([label, items]) => items.length > 0 && (
          <div className="history-group" key={label}>
            <p className="history-date-label">{label}</p>
            {items.map((chat) => (
              <button key={chat._id} className={`history-chat ${activeChatId === chat._id ? "active" : ""}`} onClick={() => onSelectChat(chat._id)} title={chat.title}>
                <span className="history-chat-icon">◷</span><span className="history-chat-title">{chat.title || "New chat"}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="sidebar-footer">
        <div className="profile-avatar">{(user?.name || "U").charAt(0).toUpperCase()}</div>
        <div className="profile-details"><p className="profile-name">{user?.name || "My Account"}</p><p className="profile-status">{user?.email || "Signed in"}</p></div>
        <button className="logout-button" onClick={onLogout} title="Log out" aria-label="Log out">↪</button>
      </div>
    </aside>
  );
}
export default Sidebar;
