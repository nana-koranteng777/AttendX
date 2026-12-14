import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, ClipboardCheck, FileText, Home, LogOut, Moon, Sun, UserRound } from 'lucide-react';
import api from '../services/api';
import MobileShell from './MobileShell';

const navigation = {
  student: [
    { path: '/student/home', label: 'Home', icon: Home },
    { path: '/student/courses', label: 'Courses', icon: BookOpen },
    { path: '/student/history', label: 'History', icon: ClipboardCheck },
    { path: '/student/profile', label: 'Profile', icon: UserRound },
  ],
  lecturer: [
    { path: '/lecturer/home', label: 'Dashboard', icon: Home },
    { path: '/lecturer/courses', label: 'Courses', icon: BookOpen },
    { path: '/lecturer/records', label: 'Records', icon: ClipboardCheck },
    { path: '/lecturer/reports', label: 'Reports', icon: FileText },
    { path: '/lecturer/profile', label: 'Profile', icon: UserRound },
  ],
};

export default function AppFrame({ role, title, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [logoutError, setLogoutError] = useState('');
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('attendx-user') || '{}'));
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem('attendx-theme', nextTheme);
  };

  const goBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
      return;
    }
    if (location.pathname.startsWith(`/${role}/courses/`)) {
      navigate(`/${role}/courses`);
    } else if (location.pathname.startsWith('/lecturer/students/')) {
      navigate('/lecturer/records');
    } else if (location.pathname === '/lecturer/sessions/new') {
      navigate('/lecturer/courses');
    } else if (location.pathname === '/student/attendance') {
      navigate('/student/courses');
    } else if (location.pathname === `/${role}/home`) {
      navigate('/');
    } else {
      navigate(`/${role}/home`);
    }
  };

  useEffect(() => {
    const syncSession = () => {
      const currentToken = localStorage.getItem('attendx-token');
      const currentUser = JSON.parse(localStorage.getItem('attendx-user') || 'null');
      if (!currentToken || !currentUser) {
        navigate('/');
        return;
      }
      setUser(currentUser);
      if (currentUser.role !== role) navigate(`/${currentUser.role}/home`);
    };
    window.addEventListener('storage', syncSession);
    return () => window.removeEventListener('storage', syncSession);
  }, [navigate, role]);

  const logout = async () => {
    if (!window.confirm('Are you sure you want to sign out?')) return;
    try {
      await api.post('/auth/logout');
    } catch (error) {
      setLogoutError(error.response?.data?.message || 'Could not end the server session. Please retry.');
      return;
    }
    localStorage.removeItem('attendx-token');
    localStorage.removeItem('attendx-user');
    navigate('/');
  };

  return (
    <MobileShell className="portal-shell">
      <header className="portal-header">
        <div className="portal-top-row">
          <Link className="portal-brand" to={`/${role}/home`}>
            <img className="portal-brand-logo" src="/acity-logo.png" alt="" />
            <span>Academic City University</span>
          </Link>
        </div>
        <div className="portal-heading">
          <div>
            <p className="portal-eyebrow">{role === 'student' ? 'STUDENT' : 'LECTURER'} PORTAL</p>
            <h1>{title}</h1>
          </div>
          <div className="portal-actions">
            <button type="button" className="portal-back-button" onClick={goBack}><ArrowLeft size={16} /> Back</button>
            <button type="button" className="icon-button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button type="button" className="icon-button" onClick={logout} aria-label="Log out"><LogOut size={18} /></button>
          </div>
        </div>
        <p className="portal-greeting">Hello, {user.name || 'there'}</p>
      </header>
      <section className="portal-content" key={location.pathname}>
        {logoutError && <p className="form-alert error">{logoutError}</p>}
        {children}
      </section>
      <nav className="bottom-navigation" aria-label="Main navigation">
        {navigation[role].map(({ path, label, icon: Icon }) => (
          <Link className={location.pathname.startsWith(path) ? 'nav-item active' : 'nav-item'} key={path} to={path}>
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </MobileShell>
  );
}
