import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuthStore } from '../context/useAuthStore';

const inputStyle = {
  width: '100%', padding: '11px 14px', fontSize: '14px',
  border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)',
  background: 'var(--surface)', color: 'var(--text-primary)',
  outline: 'none', transition: 'border-color .15s',
};

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error(t('errors.fill_fields')); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.user, data.token);
      toast.success('Welcome back, ' + data.user.name.split(' ')[0] + '!');
      navigate(data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || t('errors.login_failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - var(--nav-h))', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', background: 'var(--surface)' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '1rem' }}>🍔</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', marginBottom: '6px' }}>
            {t('auth.login_title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{t('auth.login_sub')}</p>
        </div>

        {/* Card */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '2rem', boxShadow: 'var(--shadow-md)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                {t('auth.email')}
              </label>
              <input
                type="email" value={form.email} onChange={set('email')}
                placeholder="you@example.com" required style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
                {t('auth.password')}
              </label>
              <input
                type="password" value={form.password} onChange={set('password')}
                placeholder="••••••••" required style={inputStyle}
                onFocus={(e) => e.target.style.borderColor = 'var(--brand)'}
                onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            <button type="submit" disabled={loading} style={{
              marginTop: '0.5rem', width: '100%', background: loading ? 'var(--text-muted)' : 'var(--brand)',
              color: '#fff', border: 'none', borderRadius: 'var(--radius-md)',
              padding: '13px', fontSize: '15px', fontWeight: 700,
              transition: 'background .15s',
            }}>
              {loading ? t('auth.signing_in') : t('auth.login_btn')}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)', textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)' }}>
            {t('auth.no_account')}{' '}
            <Link to="/register" style={{ color: 'var(--brand)', fontWeight: 600 }}>{t('auth.sign_up')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
