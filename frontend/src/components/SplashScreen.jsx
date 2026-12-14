export default function SplashScreen({ label = 'Loading AttendX...' }) {
  return (
    <div className="splash-screen" role="status" aria-live="polite" aria-label={label}>
      <div className="splash-logo-wrap">
        <img className="splash-logo" src="/acity-logo.png" alt="" />
        <span className="splash-shadow" aria-hidden="true" />
      </div>
      <p>{label}</p>
    </div>
  );
}
