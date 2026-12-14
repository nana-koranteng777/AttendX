import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AtSign, BadgeCheck, UserRound } from 'lucide-react';
import api from '../services/api';
import AppFrame from '../components/AppFrame';
import FormField from '../components/FormField';
import { ErrorState, LoadingState } from '../components/AsyncState';

export default function Profile({ role }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: '', identifier: '' });
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/auth/profile');
      setProfile(data.profile);
      setForm({ name: data.profile.name, identifier: data.profile.identifier });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load your profile.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const saveProfile = async (event) => {
    event.preventDefault(); setSaving(true); setMessage(''); setError('');
    try {
      const { data } = await api.put('/auth/profile', form);
      setProfile({ ...profile, ...data.user });
      localStorage.setItem('attendx-user', JSON.stringify(data.user));
      setMessage('Profile updated successfully.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save your profile.');
    } finally { setSaving(false); }
  };

  const savePassword = async (event) => {
    event.preventDefault(); setMessage(''); setError('');
    if (password.newPassword !== password.confirmPassword) return setError('New passwords do not match.');
    if (!/(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}/.test(password.newPassword)) return setError('Use 8+ characters, a number and a symbol.');
    setSaving(true);
    try {
      const { data } = await api.put('/auth/password', password);
      setMessage(data.message); setPassword({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not change your password.');
    } finally { setSaving(false); }
  };

  return (
    <AppFrame role={role} title="My profile">
      {loading ? <LoadingState label="Loading your profile..." />
        : error && !profile ? <ErrorState message={error} onRetry={load} />
          : profile && (
            <div className="portal-page">
              <div className="profile-summary"><div className="avatar"><UserRound size={25} /></div><h2>{profile.name}</h2><p>{role === 'student' ? 'Student' : 'Lecturer'} account</p></div>
              {error && <p className="form-alert error" role="alert">{error}</p>}
              {message && <p className="form-alert success" role="status">{message}</p>}
              <form className="portal-form" onSubmit={saveProfile}>
                <h2 className="section-title">Personal details</h2>
                <FormField label="Full name"><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></FormField>
                <FormField label={role === 'student' ? 'Student ID' : 'Staff ID'}><input value={form.identifier} onChange={(event) => setForm({ ...form, identifier: event.target.value })} /></FormField>
                <div className="profile-readonly"><AtSign size={16} /><span><small>University email</small><strong>{profile.email}</strong></span><BadgeCheck size={16} /></div>
                <button className="primary-button" disabled={saving}>{saving ? 'Saving...' : 'Save profile'}</button>
              </form>
              <form className="portal-form password-form" onSubmit={savePassword}>
                <h2 className="section-title">Change password</h2>
                <FormField label="Current password"><input type="password" required value={password.currentPassword} onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })} /></FormField>
                <FormField label="New password"><input type="password" required value={password.newPassword} onChange={(event) => setPassword({ ...password, newPassword: event.target.value })} /></FormField>
                <FormField label="Confirm new password"><input type="password" required value={password.confirmPassword} onChange={(event) => setPassword({ ...password, confirmPassword: event.target.value })} /></FormField>
                <button className="secondary-button" disabled={saving}>Update password</button>
              </form>
              <button className="secondary-button full-button" onClick={() => navigate(role === 'student' ? '/student/settings' : '/lecturer/settings')}>Settings & demo information</button>
            </div>
          )}
    </AppFrame>
  );
}
