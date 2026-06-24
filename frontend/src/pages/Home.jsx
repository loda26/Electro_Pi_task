import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import MenuCard from '../components/MenuCard';

const CATEGORIES = [
  { key: 'burger', icon: '🍔', label: 'Burgers' },
  { key: 'pizza', icon: '🍕', label: 'Pizzas' },
  { key: 'drinks', icon: '🥤', label: 'Drinks' },
  { key: 'desserts', icon: '🍰', label: 'Desserts' },
  { key: 'sides', icon: '🍟', label: 'Sides' },
];

export default function Home() {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const { data: popular = [] } = useQuery({
    queryKey: ['menu-popular'],
    queryFn: () => api.get('/menu').then((r) => r.data.slice(0, 4)),
  });

  return (
    <div>
      {/* ── Hero ── */}
      <section style={{
        background: 'linear-gradient(135deg, #1a1a18 0%, #2d1810 50%, #1a1a18 100%)',
        minHeight: '88vh', display: 'flex', alignItems: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* Background texture */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.06,
          backgroundImage: 'radial-gradient(circle, #E8481C 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />

        {/* Glow */}
        <div style={{
          position: 'absolute', width: '600px', height: '600px',
          background: 'radial-gradient(circle, rgba(232,72,28,.25) 0%, transparent 70%)',
          top: '50%', left: isAr ? 'auto' : '55%', right: isAr ? '55%' : 'auto',
          transform: 'translate(-50%,-50%)', pointerEvents: 'none',
        }} />

        <div className="container" style={{ position: 'relative', zIndex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', alignItems: 'center', padding: '4rem 1.5rem' }}>
          {/* Text */}
          <div>
            <span style={{
              display: 'inline-block', background: 'var(--brand)', color: '#fff',
              fontSize: '12px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase',
              padding: '4px 12px', borderRadius: '99px', marginBottom: '1.5rem',
            }}>{t('home.hero_tag')}</span>

            <h1 style={{
              fontFamily: 'var(--font-display)', fontWeight: 800,
              fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.1,
              color: '#fff', whiteSpace: 'pre-line', marginBottom: '1.25rem',
            }}>
              {t('home.hero_title')}
            </h1>

            <p style={{ color: 'rgba(255,255,255,.65)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '2rem', maxWidth: '420px' }}>
              {t('home.hero_sub')}
            </p>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link to="/menu" style={{
                background: 'var(--brand)', color: '#fff', padding: '14px 28px',
                borderRadius: 'var(--radius-md)', fontWeight: 700, fontSize: '15px',
                display: 'inline-flex', alignItems: 'center', gap: '8px',
              }}>
                {t('home.cta_menu')} →
              </Link>
              <Link to="/orders" style={{
                background: 'rgba(255,255,255,.1)', color: '#fff', padding: '14px 28px',
                borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: '15px',
                border: '1px solid rgba(255,255,255,.15)',
              }}>
                {t('home.cta_orders')}
              </Link>
            </div>
          </div>

          {/* Hero visual */}
          <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
            <div style={{
              width: '340px', height: '340px', borderRadius: '50%',
              background: 'rgba(232,72,28,.15)', border: '2px solid rgba(232,72,28,.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '10rem',
            }}>
              🍔
            </div>
            {/* Floating badges */}
            {[
              { icon: '🚀', text: 'Fast delivery', top: '10%', left: '-10%' },
              { icon: '⭐', text: '4.9 rating', bottom: '15%', right: '-5%' },
              { icon: '🔥', text: 'Hot & fresh', top: '60%', left: '-15%' },
            ].map(({ icon, text, ...pos }) => (
              <div key={text} style={{
                position: 'absolute', ...pos,
                background: 'rgba(255,255,255,.1)', backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,.15)',
                borderRadius: 'var(--radius-md)', padding: '8px 14px',
                display: 'flex', alignItems: 'center', gap: '8px',
                color: '#fff', fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap',
              }}>
                <span>{icon}</span> {text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section style={{ padding: '4rem 0', background: 'var(--surface)' }}>
        <div className="container">
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', marginBottom: '1.75rem' }}>
            {t('home.categories')}
          </h2>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {CATEGORIES.map(({ key, icon, label }) => (
              <Link key={key} to={`/menu?category=${key}`} style={{
                background: 'var(--card)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.75rem',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px',
                minWidth: '110px', transition: 'all .2s', textDecoration: 'none',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--brand)'; e.currentTarget.style.background = 'var(--brand-light)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--card)'; }}
              >
                <span style={{ fontSize: '2.25rem' }}>{icon}</span>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Popular ── */}
      {popular.length > 0 && (
        <section style={{ padding: '2rem 0 5rem', background: 'var(--surface)' }}>
          <div className="container">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem' }}>
                {t('home.popular')}
              </h2>
              <Link to="/menu" style={{ color: 'var(--brand)', fontWeight: 600, fontSize: '14px' }}>
                View all →
              </Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px,1fr))', gap: '1.25rem' }}>
              {popular.map((item) => <MenuCard key={item._id} item={item} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
