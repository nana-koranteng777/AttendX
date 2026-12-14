import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import MobileShell from '../components/MobileShell';
import AuthHeader from '../components/AuthHeader';
import FormField from '../components/FormField';

export default function Register() {
  const { role } = useParams();
  const navigate = useNavigate();
  const isStudent = role === 'student';
  const [form, setForm] = useState({ name: '', identifier: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Full name is required.';
    if (!form.identifier.trim()) next.identifier = `${isStudent ? 'Student' : 'Staff'} ID is required.`;
    else if (isStudent && !/^\d+$/.test(form.identifier)) next.identifier = 'Student ID must contain numbers only.';
    if (!/^.+@acity\.edu\.gh$/i.test(form.email)) next.email = 'Use a valid Academic City university email.';
    if (!/(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}/.test(form.password)) next.password = 'Use 8+ characters, a number and a symbol.';
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const endpoint = isStudent ? '/auth/register/student' : '/auth/register/lecturer';
      const { data } = await api.post(endpoint, form);
      localStorage.setItem('attendx-token', data.token);
      localStorage.setItem('attendx-user', JSON.stringify(data.user));
      navigate(isStudent ? '/student/home' : '/lecturer/home');
    } catch (error) {
      setErrors({ form: error.response?.data?.message || 'Unable to register.' });
    } finally {
      setLoading(false);
    }
  };

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  return (
    <MobileShell>
      <AuthHeader eyebrow={`${role.toUpperCase()} REGISTRATION`} title="Create your account" />
      <section className="auth-body registration-body">
        <p className="muted-copy form-intro">Your university email keeps your account secure.</p>
        <form onSubmit={submit}>
          <FormField label="Full name" error={errors.name}><input value={form.name} onChange={update('name')} placeholder={isStudent ? 'Ama Mensah' : 'Dr. Maya Asante'} /></FormField>
          <FormField label={isStudent ? 'Student ID' : 'Staff ID'} error={errors.identifier}><input value={form.identifier} onChange={(event) => {
            const value = event.target.value;
            setForm({ ...form, identifier: isStudent ? value.replace(/\D/g, '') : value });
          }} inputMode={isStudent ? 'numeric' : undefined} pattern={isStudent ? '[0-9]+' : undefined} maxLength={isStudent ? 20 : undefined} placeholder={isStudent ? '10022300186' : 'ACU/ST/0042'} /></FormField>
          <FormField label="University email" error={errors.email}><input value={form.email} onChange={update('email')} type="email" placeholder={`${isStudent ? 'ama.mensah' : 'maya.asante'}@acity.edu.gh`} /></FormField>
          <FormField label="Password" error={errors.password}><input value={form.password} onChange={update('password')} type="password" /></FormField>
          <FormField label="Confirm password" error={errors.confirmPassword}><input value={form.confirmPassword} onChange={update('confirmPassword')} type="password" /></FormField>
          {errors.form && <p className="form-alert error">{errors.form}</p>}
          <p className="password-help">Use 8+ characters, a number and a symbol.</p>
          <button className="primary-button" disabled={loading}>{loading ? 'Registering...' : 'Register'}</button>
          <button type="button" className="secondary-button full-button" onClick={() => navigate(`/${role}/login`)}>Already registered? Login</button>
        </form>
      </section>
    </MobileShell>
  );
}
