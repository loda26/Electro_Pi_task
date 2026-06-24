import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import OrderTracker from '../components/OrderTracker';

const STATUS_COLOR = {
  placed: { bg: '#EFF6FF', text: '#1D4ED8' },
  confirmed: { bg: '#F0FDF4', text: '#15803D' },
  preparing: { bg: '#FFFBEB', text: '#B45309' },
  out_for_delivery: { bg: '#FFF7ED', text: '#C2410C' },
  delivered: { bg: '#F0FDF4', text: '#15803D' },
  cancelled: { bg: '#FEF2F2', text: '#B91C1C' },
};

export default function OrderStatus() {
  const { t } = useTranslation();

  const { data: orders = [], isLoading, refetch } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => api.get('/orders/my').then((r) => r.data),
    refetchInterval: 30_000, // auto-refresh every 30s
  });

  if (isLoading) {
    return (
      <div style={{ minHeight: 'calc(100vh - var(--nav-h))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Loading your orders...</p>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div style={{ minHeight: 'calc(100vh - var(--nav-h))', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', padding: '2rem' }}>
        <span style={{ fontSize: '4rem' }}>📋</span>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.5rem' }}>{t('orders.empty')}</h2>
        <p style={{ color: 'var(--text-secondary)' }}>{t('orders.empty_sub')}</p>
        <Link to="/menu" style={{ background: 'var(--brand)', color: '#fff', padding: '10px 24px', borderRadius: 'var(--radius-md)', fontWeight: 600 }}>
          Browse Menu
        </Link>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--surface)', minHeight: 'calc(100vh - var(--nav-h))', padding: '2rem 0' }}>
      <div className="container" style={{ maxWidth: '780px' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem' }}>
            {t('orders.title')}
          </h1>
          <button onClick={() => refetch()} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '7px 14px', fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)' }}>
            ↻ Refresh
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {orders.map((order) => {
            const colors = STATUS_COLOR[order.status] || STATUS_COLOR.placed;
            const date = new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

            return (
              <div key={order._id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                {/* Order header */}
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '15px' }}>
                      {t('orders.order_id')} #{order._id.slice(-8).toUpperCase()}
                    </p>
                    <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{date}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--brand)' }}>
                      ${order.totalPrice.toFixed(2)}
                    </span>
                    <span style={{ background: colors.bg, color: colors.text, borderRadius: '99px', padding: '4px 12px', fontSize: '12px', fontWeight: 700 }}>
                      {t(`status.${order.status}`)}
                    </span>
                  </div>
                </div>

                {/* Tracker */}
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)' }}>
                  <OrderTracker status={order.status} />
                </div>

                {/* Items + details */}
                <div style={{ padding: '1.25rem 1.5rem' }}>
                  <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '8px' }}>
                        {t('orders.items')}
                      </p>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        {order.items.map((item, i) => (
                          <p key={i} style={{ fontSize: '14px' }}>
                            {item.name} <span style={{ color: 'var(--text-muted)' }}>× {item.quantity}</span>
                            <span style={{ color: 'var(--brand)', marginLeft: '8px', fontWeight: 600 }}>
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </p>
                        ))}
                      </div>
                    </div>

                    <div style={{ minWidth: '160px' }}>
                      <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '8px' }}>
                        Details
                      </p>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        📍 {order.address}
                      </p>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                        📞 {order.phone}
                      </p>
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        💳 {order.paymentMethod === 'cash' ? 'Cash on Delivery' : 'Online Payment'}
                        {' — '}
                        <span style={{ color: order.paymentStatus === 'paid' ? 'var(--success)' : 'var(--warning)' }}>
                          {order.paymentStatus}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
