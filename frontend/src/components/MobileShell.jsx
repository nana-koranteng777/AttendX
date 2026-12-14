export default function MobileShell({ children, className = '', showStatusBar = true }) {
  return (
    <main className="app-stage">
      <div className={`phone-shell ${className}`}>
        {showStatusBar && (
          <div className="status-bar" aria-hidden="true">
            <span>9:41</span>
            <span>▮▮▮ &nbsp; 100%</span>
          </div>
        )}
        {children}
        <div className="home-indicator" aria-hidden="true"><span /></div>
      </div>
    </main>
  );
}
