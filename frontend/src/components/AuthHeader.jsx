import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function AuthHeader({ eyebrow, title }) {
  const navigate = useNavigate();
  return (
    <header className="auth-header">
      <button type="button" className="back-button" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} strokeWidth={2.5} /> Back
      </button>
      <div className="auth-branding">
        <img className="auth-brand-logo" src="/acity-logo.png" alt="" />
        <span>Academic City University</span>
      </div>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      {title && <h1>{title}</h1>}
    </header>
  );
}
