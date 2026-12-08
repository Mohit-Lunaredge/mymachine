import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

/**
 * /sso?token=... — one-click sign-in from the WorkMeka Project CRM.
 * Sends the CRM's one-time token to the backend, then signs in like the normal login page.
 */
export default function SsoLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const started = useRef(false); // the token works once, so never send it twice

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(window.location.search).get('token');
    window.history.replaceState(null, '', '/sso'); // keep the token out of history
    if (!token) { setError('The sign-in link is missing its token.'); return; }
    api.post('/auth/sso', { token })
      .then(({ data }) => { login(data.token, data.user); navigate('/dashboard', { replace: true }); })
      .catch((err) => setError(err.response?.data?.error || 'Single sign-on failed.'));
  }, [login, navigate]);

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      {error ? (
        <div style={{ textAlign: 'center', maxWidth: 420 }}>
          <h2 style={{ margin: '0 0 8px' }}>Couldn't sign you in</h2>
          <p style={{ color: '#666' }}>{error}</p>
          <a href="/login">Sign in with your password instead</a>
        </div>
      ) : (
        <p style={{ color: '#666' }}>Signing you in from WorkMeka CRM…</p>
      )}
    </div>
  );
}
