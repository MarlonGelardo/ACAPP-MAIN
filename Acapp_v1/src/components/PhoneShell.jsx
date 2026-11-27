function StatusBar() {
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="phone-status-bar">
      <span className="status-time">{time}</span>
      <div className="status-icons">
        <svg width="17" height="12" viewBox="0 0 17 12" fill="#0f1419">
          <rect x="0" y="8" width="3" height="4" rx="0.5"/>
          <rect x="4.5" y="5" width="3" height="7" rx="0.5"/>
          <rect x="9" y="2" width="3" height="10" rx="0.5"/>
          <rect x="13.5" y="0" width="3" height="12" rx="0.5"/>
        </svg>
        <svg width="16" height="12" viewBox="0 0 24 18" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round">
          <path d="M1 6C5.5 1.5 18.5 1.5 23 6"/>
          <path d="M4.5 10C7.5 7 16.5 7 19.5 10"/>
          <path d="M8.5 14C10 12.5 14 12.5 15.5 14"/>
          <circle cx="12" cy="17" r="1.2" fill="#0f1419" stroke="none"/>
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3" stroke="#0f1419" strokeWidth="1.2"/>
          <rect x="22" y="3.5" width="2.5" height="5" rx="1.2" fill="#0f1419"/>
          <rect x="2" y="2" width="17" height="8" rx="2" fill="#0f1419"/>
        </svg>
      </div>
    </div>
  );
}

// nav prop is optional — pass <BottomNav /> to pin it inside the shell
function PhoneShell({ children, nav }) {
  return (
    <div className="phone-shell">
      <StatusBar />
      <div className="phone-body">
        <div className="phone-content">
          {children}
        </div>
        {nav && <div className="phone-nav">{nav}</div>}
      </div>
    </div>
  );
}

export default PhoneShell;
