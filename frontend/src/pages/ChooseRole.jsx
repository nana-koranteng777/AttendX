import { useSearchParams, useNavigate } from 'react-router-dom';
import MobileShell from '../components/MobileShell';
import AuthHeader from '../components/AuthHeader';

export default function ChooseRole() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const mode = params.get('mode') === 'register' ? 'register' : 'login';

  const go = (role) => navigate(`/${role}/${mode}`);

  return (
    <MobileShell>
      <AuthHeader eyebrow="ONE CAMPUS. TWO EXPERIENCES." title="Choose your role" />
      <section className="auth-body role-body">
        <p className="muted-copy">Choose your role to continue. You can switch from the login screen.</p>
        <article className="role-card">
          <h2>I’m a student</h2>
          <p>Check in to class and track your attendance.</p>
          <button className="primary-button" onClick={() => go('student')}>Continue as student</button>
        </article>
        <article className="role-card">
          <h2>I’m a lecturer</h2>
          <p>Start sessions, verify attendance and explore reports.</p>
          <button className="primary-button" onClick={() => go('lecturer')}>Continue as lecturer</button>
        </article>
        <p className="role-footer">Academic City University<br />Make Your Mark.</p>
      </section>
    </MobileShell>
  );
}
