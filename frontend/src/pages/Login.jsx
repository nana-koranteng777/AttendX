import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import api from '../services/api';
import MobileShell from '../components/MobileShell';
import AuthHeader from '../components/AuthHeader';
import FormField from '../components/FormField';

export default function Login() {
  const { role } = useParams();
  const navigate = useNavigate();
  const isStudent = role === 'student';
  const [form, setForm] = useState({ email: isStudent ? 'ama.mensah@acity.edu.gh' : 'maya.asante@acity.edu.gh', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!form.email || !form.password) return setError('Enter your email and password.');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      if (data.user.role !== role) throw new Error(`Please use the ${data.user.role} login.`);
      localStorage.setItem('attendx-token', data.token);
      localStorage.setItem('attendx-user', JSON.stringify(data.user));
      navigate(isStudent ? '/student/home' : '/lecturer/home');
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Unable to login.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MobileShell showStatusBar={false}>
      <AuthHeader eyebrow={`${role.toUpperCase()} ACCESS`} title="Welcome back" />
      <section className="auth-body">
        <p className="muted-copy form-intro">Sign in with your university account.</p>
        <form onSubmit={submit}>
          <FormField label="University email">
            <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} type="email" />
          </FormField>
          <FormField label="Password">
            <div className="password-input">
              <input value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} type={showPassword ? 'text' : 'password'} placeholder="Enter password" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Show password">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
          </FormField>
          {error && <p className="form-alert error">{error}</p>}
          <button type="button" className="text-button" onClick={() => navigate('/reset-password')}>Forgot password?</button>
          <button className="primary-button" disabled={loading}>{loading ? 'Logging in...' : 'Login'}</button>
          <button type="button" className="secondary-button full-button" onClick={() => navigate(`/${role}/register`)}>New here? Sign up</button>
          <button type="button" className="secondary-button full-button" onClick={() => navigate(`/${isStudent ? 'lecturer' : 'student'}/login`)}>Switch to {isStudent ? 'lecturer' : 'student'}</button>
        </form>
        <p className="demo-note">Demonstration account · Fictional sample data</p>
      </section>
    </MobileShell>
  );
}
