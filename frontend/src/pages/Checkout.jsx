import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useCartStore } from '../context/useCartStore';
import { useAuthStore } from '../context/useAuthStore';

const inputStyle = {
  width: '100%', padding: '11px 14px', fontSize: '14px',
  border: '1.5px solid var(--border)', borderRadius: 'var(--radius-md)',
  background: 'var(--surface)', color: 'var(--text-primary)', outline: 'none',
};

const Label = ({ children, required }) => (
  <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px', color: 'var(--text-secondary)' }}>
    {children}{required && <span style={{ color: 'var(--brand)', marginLeft: '3px' }}>*</span>}
  </label>
);

export default function Checkout() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const [form, setForm] = useState({
    name: user?.name || '',
    address: user?.address || '',
    phone: user?.phone || '',
    paymentMethod: 'cash',
  });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const focus = (e) => (e.target.style.borderColor = 'var(--brand)');
  const blur = (e) => (e.target.style.borderColor = 'var(--border)');

  const subtotal = totalPrice();
  const delivery = 0;
  const total = subtotal + delivery;

  if (items.length === 0) {
    return (
      <div style={{ minHeight: 'calc(100vh - var(--nav-h))', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
        <span style={{ fontSize: '3rem' }}>🛒</span>
        <p style={{ color: 'var(--text-secondary)' }}>Your cart is empty.</p>
        <Link to="/menu" style={{ background: 'var(--brand)', color: '#fff', padding: '10px 20px', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>Browse Menu</Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.address || !form.phone) { toast.error(t('errors.fill_fields')); return; }
    setLoading(true);
    try {
      await api.post('/orders', {
        items: items.map((i) => ({
          menuItem: i._id,
          name: i.name,
          price: i.price,
          quantity: i.qty,
        })),
        totalPrice: total,
        paymentMethod: form.paymentMethod,
        address: form.address,
        phone: form.phone,
      });
      clearCart();
      toast.success(t('checkout.success'));
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || t('errors.generic'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: 'var(--surface)', minHeight: 'calc(100vh - var(--nav-h))', padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: '900px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', marginBottom: '2rem' }}>
          {t('checkout.title')}
        </h1>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem', alignItems: 'start' }}>
            {/* Left: form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Delivery details */}
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
                <h2 style={{ fontWeight: 700, fontSize: '15px', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  📦 {t('checkout.delivery_info')}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <Label>{t('checkout.name')}</Label>
                    <input value={form.name} onChange={set('name')} placeholder="Ahmed Ali" style={inputStyle} onFocus={focus} onBlur={blur} />
                  </div>
                  <div>
                    <Label required>{t('checkout.address')}</Label>
                    <input value={form.address} onChange={set('address')} placeholder="123 Tahrir St, Cairo" required style={inputStyle} onFocus={focus} onBlur={blur} />
                  </div>
                  <div>
                    <Label required>{t('checkout.phone')}</Label>
                    <input type="tel" value={form.phone} onChange={set('phone')} placeholder="01012345678" required style={inputStyle} onFocus={focus} onBlur={blur} />
                  </div>
                </div>
              </div>

              {/* Payment method */}
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
                <h2 style={{ fontWeight: 700, fontSize: '15px', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  💳 {t('checkout.payment')}
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {[
                    { value: 'cash', icon: '💵', label: t('checkout.cash'), desc: 'Pay when your order arrives.' },
                    { value: 'online', icon: '💳', label: t('checkout.online'), desc: t('checkout.online_note') },
                  ].map(({ value, icon, label, desc }) => (
                    <label key={value} style={{
                      display: 'flex', alignItems: 'flex-start', gap: '12px',
                      padding: '14px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                      border: `2px solid ${form.paymentMethod === value ? 'var(--brand)' : 'var(--border)'}`,
                      background: form.paymentMethod === value ? 'var(--brand-light)' : 'var(--surface)',
                      transition: 'all .15s',
                    }}>
                      <input type="radio" name="payment" value={value} checked={form.paymentMethod === value}
                        onChange={set('paymentMethod')} style={{ marginTop: '3px', accentColor: 'var(--brand)' }} />
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '14px' }}>{icon} {label}</p>
                        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>{desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: order summary */}
            <div style={{ position: 'sticky', top: 'calc(var(--nav-h) + 1rem)' }}>
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
                <h2 style={{ fontWeight: 700, fontSize: '15px', marginBottom: '1.25rem' }}>🧾 Order Summary</h2>

                {/* Items */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '1.25rem' }}>
                  {items.map((item) => (
                    <div key={item._id} style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                      <img src={item.image} alt={item.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', flexShrink: 0 }}
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'; }} />
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: '13px', fontWeight: 600 }}>{item.name}</p>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>× {item.qty}</p>
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: 700 }}>${(item.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div style={{ height: '1px', background: 'var(--border)', margin: '1rem 0' }} />

                {/* Totals */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                    <span>{t('cart.subtotal')}</span><span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)' }}>
                    <span>{t('cart.delivery')}</span>
                    <span style={{ color: 'var(--success)' }}>{t('cart.free')}</span>
                  </div>
                  <div style={{ height: '1px', background: 'var(--border)' }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '16px' }}>
                    <span>{t('cart.total')}</span>
                    <span style={{ color: 'var(--brand)' }}>${total.toFixed(2)}</span>
                  </div>
                </div>

                <button type="submit" disabled={loading} style={{
                  marginTop: '1.25rem', width: '100%',
                  background: loading ? 'var(--text-muted)' : 'var(--brand)',
                  color: '#fff', border: 'none', borderRadius: 'var(--radius-md)',
                  padding: '14px', fontSize: '15px', fontWeight: 700,
                }}>
                  {loading ? t('checkout.placing') : `${t('checkout.place')} →`}
                </button>

                <Link to="/cart" style={{ display: 'block', textAlign: 'center', marginTop: '10px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  ← Edit cart
                </Link>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
