import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCartStore } from '../context/useCartStore';
import { useAuthStore } from '../context/useAuthStore';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const totalItems = useCartStore((s) => s.totalItems());
  const { user, logout } = useAuthStore();

  const toggleLang = () => {
    const next = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(next);
    localStorage.setItem('lang', next);
  };

  const handleLogout = () => {
    logout();
    toast.success(t('nav.logout'));
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      height: 'var(--nav-h)',
      background: 'rgba(250,250,248,0.92)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', gap: '2rem', width: '100%' }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.25rem', color: 'var(--brand)', flexShrink: 0 }}>
          <span style={{ fontSize: '1.5rem' }}>🍔</span> FoodApp
        </Link>

        {/* Nav links */}
        <div style={{ display: 'flex', gap: '0.25rem', flex: 1 }}>
          {[
            { to: '/', label: t('nav.home') },
            { to: '/menu', label: t('nav.menu') },
            ...(user ? [{ to: '/orders', label: t('nav.my_orders') }] : []),
            ...(user?.role === 'admin' ? [{ to: '/admin', label: t('nav.admin') }] : []),
          ].map(({ to, label }) => (
            <Link key={to} to={to} style={{
              padding: '6px 14px', borderRadius: 'var(--radius-sm)', fontSize: '14px', fontWeight: 500,
              color: isActive(to) ? 'var(--brand)' : 'var(--text-secondary)',
              background: isActive(to) ? 'var(--brand-light)' : 'transparent',
              transition: 'all .15s',
            }}>{label}</Link>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* Lang toggle */}
          <button onClick={toggleLang} style={{
            background: 'var(--border)', border: 'none', borderRadius: 'var(--radius-sm)',
            padding: '6px 12px', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)',
          }}>
            {i18n.language === 'en' ? 'عربي' : 'EN'}
          </button>

          {/* Cart */}
          <Link to="/cart" style={{
            position: 'relative', background: totalItems > 0 ? 'var(--brand)' : 'var(--border)',
            color: totalItems > 0 ? '#fff' : 'var(--text-primary)',
            border: 'none', borderRadius: 'var(--radius-sm)', padding: '6px 14px',
            fontSize: '14px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '6px',
            transition: 'all .15s',
          }}>
            🛒 {t('nav.cart')}
            {totalItems > 0 && (
              <span style={{
                background: '#fff', color: 'var(--brand)', borderRadius: '99px',
                fontSize: '11px', fontWeight: 700, padding: '1px 6px', lineHeight: 1.5,
              }}>{totalItems}</span>
            )}
          </Link>

          {/* Auth */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                {user.name.split(' ')[0]}
              </span>
              <button onClick={handleLogout} style={{
                background: 'transparent', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)', padding: '6px 12px',
                fontSize: '13px', color: 'var(--text-secondary)',
              }}>
                {t('nav.logout')}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" style={{
                background: 'transparent', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)', padding: '6px 14px',
                fontSize: '13px', color: 'var(--text-secondary)',
              }}>{t('nav.login')}</Link>
              <Link to="/register" style={{
                background: 'var(--brand)', color: '#fff',
                borderRadius: 'var(--radius-sm)', padding: '6px 14px',
                fontSize: '13px', fontWeight: 500,
              }}>{t('nav.register')}</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
