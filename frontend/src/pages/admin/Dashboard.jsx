import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const RECENT_STATUS_COLOR = {
  placed: '#3B82F6', confirmed: '#10B981', preparing: '#F59E0B',
  out_for_delivery: '#F97316', delivered: '#22C55E', cancelled: '#EF4444',
};

export default function Dashboard() {
  const { data: stats = {}, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => api.get('/admin/stats').then((r) => r.data),
  });

  const { data: recentOrders = [] } = useQuery({
    queryKey: ['admin-recent-orders'],
    queryFn: () => api.get('/orders/all').then((r) => r.data.slice(0, 8)),
  });

  const statCards = [
    { icon: '📦', label: 'Total Orders', value: stats.totalOrders ?? '—', link: '/admin/orders', color: '#3B82F6' },
    { icon: '👥', label: 'Total Users', value: stats.totalUsers ?? '—', color: '#10B981' },
    { icon: '💰', label: 'Paid Revenue', value: stats.revenue != null ? `$${stats.revenue.toFixed(2)}` : '—', color: '#F59E0B' },
  ];

  return (
    <div style={{ background: 'var(--surface)', minHeight: 'calc(100vh - var(--nav-h))', padding: '2rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', marginBottom: '4px' }}>
            Admin Dashboard
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
          {statCards.map(({ icon, label, value, link, color }) => {
            const card = (
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', display: 'flex', alignItems: 'flex-start', gap: '14px', transition: 'box-shadow .2s', boxShadow: 'var(--shadow-sm)', cursor: link ? 'pointer' : 'default' }}
                onMouseEnter={(e) => link && (e.currentTarget.style.boxShadow = 'var(--shadow-md)')}
                onMouseLeave={(e) => link && (e.currentTarget.style.boxShadow = 'var(--shadow-sm)')}>
                <div style={{ width: '44px', height: '44px', borderRadius: 'var(--radius-md)', background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>
                  {icon}
                </div>
                <div>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px' }}>{label}</p>
                  <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', color: statsLoading ? 'var(--border)' : color }}>
                    {statsLoading ? '...' : value}
                  </p>
                </div>
              </div>
            );
            return link ? <Link key={label} to={link} style={{ textDecoration: 'none' }}>{card}</Link> : <div key={label}>{card}</div>;
          })}
        </div>

        {/* Quick actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
          <Link to="/admin/menu" style={{
            background: 'linear-gradient(135deg, var(--brand) 0%, var(--brand-dark) 100%)',
            borderRadius: 'var(--radius-lg)', padding: '1.5rem', color: '#fff', textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: '14px',
          }}>
            <span style={{ fontSize: '2rem' }}>🍔</span>
            <div>
              <p style={{ fontWeight: 700, fontSize: '15px' }}>Manage Menu</p>
              <p style={{ fontSize: '13px', opacity: 0.8 }}>Add, edit, delete items</p>
            </div>
            <span style={{ marginLeft: 'auto', fontSize: '20px' }}>→</span>
          </Link>
          <Link to="/admin/orders" style={{
            background: 'var(--card)', border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)', padding: '1.5rem', color: 'var(--text-primary)', textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: '14px',
          }}>
            <span style={{ fontSize: '2rem' }}>📋</span>
            <div>
              <p style={{ fontWeight: 700, fontSize: '15px' }}>Manage Orders</p>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Update order statuses</p>
            </div>
            <span style={{ marginLeft: 'auto', fontSize: '20px', color: 'var(--text-muted)' }}>→</span>
          </Link>
        </div>

        {/* Recent orders table */}
        {recentOrders.length > 0 && (
          <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontWeight: 700, fontSize: '15px' }}>Recent Orders</h2>
              <Link to="/admin/orders" style={{ fontSize: '13px', color: 'var(--brand)', fontWeight: 600 }}>View all →</Link>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface)' }}>
                  {['ID', 'Customer', 'Total', 'Payment', 'Status'].map((h) => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.04em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id} style={{ borderTop: '1px solid var(--border)' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '12px 16px', fontSize: '13px', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>#{order._id.slice(-6).toUpperCase()}</td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 500 }}>{order.user?.name || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: '13px', fontWeight: 700, color: 'var(--brand)' }}>${order.totalPrice.toFixed(2)}</td>
                    <td style={{ padding: '12px 16px', fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>{order.paymentMethod}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ background: RECENT_STATUS_COLOR[order.status] + '18', color: RECENT_STATUS_COLOR[order.status], borderRadius: '99px', padding: '3px 10px', fontSize: '12px', fontWeight: 600, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                        {order.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
