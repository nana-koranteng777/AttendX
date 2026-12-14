import { useState } from 'react';
import api from '../services/api';
import MobileShell from '../components/MobileShell';
import AuthHeader from '../components/AuthHeader';
import FormField from '../components/FormField';

export default function ResetPassword() {
  const [email, setEmail] = useState('ama.mensah@acity.edu.gh');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setMessage(''); setError('');
    try {
      const { data } = await api.post('/auth/password/reset', { email });
      setMessage(`${data.message}. The link expires in ${data.expiresInMinutes} minutes.`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to send reset link.');
    }
  };

  return (
    <MobileShell>
      <AuthHeader eyebrow="ACCOUNT RECOVERY" title="Forgot your password?" />
      <section className="auth-body reset-body">
        <p className="muted-copy form-intro">Enter your university email to receive a secure reset link.</p>
        <form onSubmit={submit}>
          <FormField label="University email"><input value={email} onChange={(event) => setEmail(event.target.value)} type="email" /></FormField>
          {error && <p className="form-alert error">{error}</p>}
          {message && <p className="form-alert success">{message}</p>}
          <button className="primary-button">Send reset link</button>
          <p className="password-help">For your security, the link expires in 15 minutes.</p>
        </form>
      </section>
    </MobileShell>
  );
}
