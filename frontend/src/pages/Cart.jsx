import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCartStore } from '../context/useCartStore';
import { useAuthStore } from '../context/useAuthStore';

export default function Cart() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { items, removeItem, updateQty, totalPrice, clearCart } = useCartStore();
  const { token } = useAuthStore();

  const delivery = 0;
  const total = totalPrice();

  if (items.length === 0) {
    return (
      <div style={{ minHeight: 'calc(100vh - var(--nav-h))', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '2rem' }}>
        <span style={{ fontSize: '4rem' }}>🛒</span>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.5rem' }}>{t('cart.empty')}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{t('cart.empty_sub')}</p>
        <Link to="/menu" style={{ background: 'var(--brand)', color: '#fff', padding: '10px 24px', borderRadius: 'var(--radius-md)', fontWeight: 600, fontSize: '14px' }}>
          {t('cart.go_menu')}
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 1.5rem', maxWidth: '900px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem' }}>{t('cart.title')}</h1>
        <button onClick={clearCart} style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '6px 14px', fontSize: '13px', color: 'var(--text-secondary)' }}>
          Clear all
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '2rem', alignItems: 'start' }}>
        {/* Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {items.map((item) => (
            <div key={item._id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <img
                src={item.image}
                alt={item.name}
                style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: 'var(--radius-md)', flexShrink: 0 }}
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80'; }}
              />
              <div style={{ flex: 1 }}>
                <h3 style={{ fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>{item.name}</h3>
                <p style={{ color: 'var(--brand)', fontWeight: 700 }}>${item.price.toFixed(2)}</p>
              </div>
              {/* Qty controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => updateQty(item._id, item.qty - 1)} style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1px solid var(--border)', background: 'var(--surface)', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>−</button>
                <span style={{ fontWeight: 600, minWidth: '20px', textAlign: 'center' }}>{item.qty}</span>
                <button onClick={() => updateQty(item._id, item.qty + 1)} style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1px solid var(--border)', background: 'var(--surface)', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
              </div>
              <div style={{ minWidth: '70px', textAlign: 'right' }}>
                <p style={{ fontWeight: 700 }}>${(item.price * item.qty).toFixed(2)}</p>
              </div>
              <button onClick={() => removeItem(item._id)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', fontSize: '18px', padding: '4px', lineHeight: 1 }}>×</button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', position: 'sticky', top: 'calc(var(--nav-h) + 1rem)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', marginBottom: '1.25rem' }}>Order Summary</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span>{t('cart.subtotal')}</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
              <span>{t('cart.delivery')}</span>
              <span style={{ color: 'var(--success)' }}>{t('cart.free')}</span>
            </div>
            <div style={{ height: '1px', background: 'var(--border)', margin: '6px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '16px' }}>
              <span>{t('cart.total')}</span>
              <span style={{ color: 'var(--brand)' }}>${(total + delivery).toFixed(2)}</span>
            </div>
          </div>
          <button
            onClick={() => token ? navigate('/checkout') : navigate('/login')}
            style={{ marginTop: '1.25rem', width: '100%', background: 'var(--brand)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', padding: '13px', fontSize: '15px', fontWeight: 700 }}
          >
            {t('cart.checkout')} →
          </button>
          <Link to="/menu" style={{ display: 'block', textAlign: 'center', marginTop: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
            ← Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
