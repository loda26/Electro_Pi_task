import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import api from '../api/axios';
import MenuCard from '../components/MenuCard';

const CATEGORIES = [
  { key: 'all', icon: '🍽️' },
  { key: 'burger', icon: '🍔' },
  { key: 'pizza', icon: '🍕' },
  { key: 'drinks', icon: '🥤' },
  { key: 'desserts', icon: '🍰' },
  { key: 'sides', icon: '🍟' },
];

export default function Menu() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');

  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) setCategory(cat);
  }, [searchParams]);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['menu', category],
    queryFn: () =>
      api.get(`/menu${category !== 'all' ? `?category=${category}` : ''}`).then((r) => r.data),
  });

  const filtered = items.filter((item) =>
    search === '' ||
    item.name.toLowerCase().includes(search.toLowerCase()) ||
    item.nameAr?.includes(search)
  );

  const handleCat = (key) => {
    setCategory(key);
    setSearch('');
    if (key === 'all') setSearchParams({});
    else setSearchParams({ category: key });
  };

  return (
    <div style={{ background: 'var(--surface)', minHeight: 'calc(100vh - var(--nav-h))' }}>
      {/* Page header */}
      <div style={{ background: 'var(--card)', borderBottom: '1px solid var(--border)', padding: '2rem 0' }}>
        <div className="container">
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2rem', marginBottom: '1.25rem' }}>
            {t('menu.title')}
          </h1>
          {/* Search */}
          <div style={{ position: 'relative', maxWidth: '420px' }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '16px', pointerEvents: 'none' }}>🔍</span>
            <input
              type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder={t('menu.search')}
              style={{ width: '100%', padding: '10px 14px 10px 38px', fontSize: '14px', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)', background: 'var(--surface)', outline: 'none' }}
              onFocus={(e) => (e.target.style.borderColor = 'var(--brand)')}
              onBlur={(e) => (e.target.style.borderColor = 'var(--border)')}
            />
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '1.5rem' }}>
        {/* Category pills */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '2rem', flexWrap: 'wrap' }}>
          {CATEGORIES.map(({ key, icon }) => (
            <button key={key} onClick={() => handleCat(key)} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              background: category === key ? 'var(--brand)' : 'var(--card)',
              color: category === key ? '#fff' : 'var(--text-secondary)',
              border: `1.5px solid ${category === key ? 'var(--brand)' : 'var(--border)'}`,
              borderRadius: '99px', padding: '7px 16px', fontSize: '13px', fontWeight: 600,
              transition: 'all .15s',
            }}>
              <span>{icon}</span>
              {key === 'all' ? t('menu.all') : key.charAt(0).toUpperCase() + key.slice(1)}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!isLoading && (
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            {filtered.length} item{filtered.length !== 1 ? 's' : ''}
            {search && ` for "${search}"`}
          </p>
        )}

        {/* Grid */}
        {isLoading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px,1fr))', gap: '1.25rem' }}>
            {[...Array(8)].map((_, i) => (
              <div key={i} style={{ background: 'var(--card)', borderRadius: 'var(--radius-lg)', height: '280px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ height: '180px', background: 'linear-gradient(90deg, #f0f0ee 25%, #e8e8e6 50%, #f0f0ee 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s infinite' }} />
                <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ height: '16px', background: '#f0f0ee', borderRadius: '4px', width: '70%' }} />
                  <div style={{ height: '12px', background: '#f0f0ee', borderRadius: '4px', width: '90%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🍽️</span>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px' }}>{t('menu.empty')}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px,1fr))', gap: '1.25rem' }}>
            {filtered.map((item) => <MenuCard key={item._id} item={item} />)}
          </div>
        )}
      </div>

      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
}
