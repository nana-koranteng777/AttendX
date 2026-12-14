export default function MobileShell({ children, className = '' }) {
  return (
    <main className="app-stage">
      <div className={`phone-shell ${className}`}>
        {children}
        <div className="home-indicator" aria-hidden="true"><span /></div>
      </div>
    </main>
  );
}
