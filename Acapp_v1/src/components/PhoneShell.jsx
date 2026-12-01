function PhoneShell({ children, nav }) {
  return (
    <div className="phone-shell">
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
