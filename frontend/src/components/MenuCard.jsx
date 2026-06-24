import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCartStore } from '../context/useCartStore';
import toast from 'react-hot-toast';

export default function MenuCard({ item }) {
  const { t, i18n } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);
  const isAr = i18n.language === 'ar';

  const handleAdd = () => {
    addItem(item);
    setAdded(true);
    toast.success(`${isAr ? item.nameAr : item.name} ${t('menu.added')}`);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div style={{
      background: 'var(--card)', borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border)', overflow: 'hidden',
      boxShadow: 'var(--shadow-sm)', transition: 'box-shadow .2s, transform .2s',
      display: 'flex', flexDirection: 'column',
    }}
      onMouseEnter={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; e.currentTarget.style.transform = 'none'; }}
    >
      {/* Image */}
      <div style={{ position: 'relative', height: '180px', overflow: 'hidden', background: '#f5f5f3' }}>
        <img
          src={item.image}
          alt={isAr ? item.nameAr : item.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .3s' }}
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80'; }}
        />
        {!item.available && (
          <div style={{
            position: 'absolute', inset: 0, background: 'rgba(0,0,0,.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span style={{ color: '#fff', fontWeight: 600, fontSize: '14px' }}>Unavailable</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1rem', lineHeight: 1.3 }}>
          {isAr ? item.nameAr : item.name}
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, flex: 1 }}>
          {isAr ? item.descriptionAr : item.description}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--brand)' }}>
            ${item.price.toFixed(2)}
          </span>
          <button
            onClick={handleAdd}
            disabled={!item.available}
            style={{
              background: added ? '#2E7D32' : 'var(--brand)',
              color: '#fff', border: 'none', borderRadius: 'var(--radius-sm)',
              padding: '8px 16px', fontSize: '13px', fontWeight: 600,
              transition: 'background .2s', opacity: item.available ? 1 : 0.4,
            }}
          >
            {added ? '✓ ' + t('menu.added') : t('menu.add')}
          </button>
        </div>
      </div>
    </div>
  );
}
