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

const Field = ({ label, children }) => (
  <div>
    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
      {label}
    </label>
    {children}
  </div>
);

export default function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', address: '' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const focus = (e) => (e.target.style.borderColor = 'var(--brand)');
  const blur = (e) => (e.target.style.borderColor = 'var(--border)');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.error(t('errors.fill_fields')); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data.user, data.token);
      toast.success('Account created! Welcome, ' + data.user.name.split(' ')[0] + '!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || t('errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - var(--nav-h))', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem', background: 'var(--surface)' }}>
      <div style={{ width: '100%', maxWidth: '460px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '1rem' }}>🍔</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', marginBottom: '6px' }}>
            {t('auth.register_title')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{t('auth.register_sub')}</p>
        </div>

        {/* Card */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '2rem', boxShadow: 'var(--shadow-md)' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Name + Email row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Field label={t('auth.name')}>
                <input type="text" value={form.name} onChange={set('name')} placeholder="Ahmed Ali"
                  required style={inputStyle} onFocus={focus} onBlur={blur} />
              </Field>
              <Field label={t('auth.email')}>
                <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com"
                  required style={inputStyle} onFocus={focus} onBlur={blur} />
              </Field>
            </div>

            <Field label={t('auth.password')}>
              <input type="password" value={form.password} onChange={set('password')} placeholder="Min. 6 characters"
                required style={inputStyle} onFocus={focus} onBlur={blur} />
            </Field>

            {/* Phone + optional address */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <Field label={`${t('auth.phone')} (optional)`}>
                <input type="tel" value={form.phone} onChange={set('phone')} placeholder="01012345678"
                  style={inputStyle} onFocus={focus} onBlur={blur} />
              </Field>
              <Field label={`${t('auth.address')} (optional)`}>
                <input type="text" value={form.address} onChange={set('address')} placeholder="Cairo, Egypt"
                  style={inputStyle} onFocus={focus} onBlur={blur} />
              </Field>
            </div>

            <button type="submit" disabled={loading} style={{
              marginTop: '0.5rem', width: '100%',
              background: loading ? 'var(--text-muted)' : 'var(--brand)',
              color: '#fff', border: 'none', borderRadius: 'var(--radius-md)',
              padding: '13px', fontSize: '15px', fontWeight: 700,
              transition: 'background .15s',
            }}>
              {loading ? t('auth.registering') : t('auth.register_btn')}
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)', textAlign: 'center', fontSize: '14px', color: 'var(--text-secondary)' }}>
            {t('auth.have_account')}{' '}
            <Link to="/login" style={{ color: 'var(--brand)', fontWeight: 600 }}>{t('auth.sign_in')}</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
