import { useNavigate } from 'react-router-dom';
import MobileShell from '../components/MobileShell';

export default function Welcome() {
  const navigate = useNavigate();
  return (
    <MobileShell>
      <header className="brand-header">
        <img className="brand-logo" src="/acity-logo.png" alt="" />
        <span>Academic City University</span>
      </header>
      <section className="auth-body welcome-body">
        <div className="promise-card">
          <h1>PRESENT.<br />VERIFIED.<br />READY TO LEARN.</h1>
          <p className="promise-subtitle">Less roll call. More class time.</p>
          <div className="location-promise">
            <strong>✓ &nbsp; You’re in the right place</strong>
          </div>
        </div>
        <h2 className="welcome-title">Your attendance,<br />without the roll call.</h2>
        <p className="muted-copy">Secure classroom check-ins for students. Clear attendance insights for lecturers.</p>
        <button className="primary-button" onClick={() => navigate('/role')}>Get Started</button>
        <div className="button-grid">
          <button className="secondary-button" onClick={() => navigate('/role?mode=login')}>Login</button>
          <button className="secondary-button" onClick={() => navigate('/role?mode=register')}>Sign Up</button>
        </div>
        <p className="demo-note">Location is checked only when you submit attendance.</p>
      </section>
    </MobileShell>
  );
}
