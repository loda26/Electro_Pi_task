import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import OrderTracker from '../../components/OrderTracker';

const STATUSES = ['placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

const STATUS_COLOR = {
  placed: { bg: '#EFF6FF', text: '#1D4ED8' },
  confirmed: { bg: '#F0FDF4', text: '#15803D' },
  preparing: { bg: '#FFFBEB', text: '#B45309' },
  out_for_delivery: { bg: '#FFF7ED', text: '#C2410C' },
  delivered: { bg: '#DCFCE7', text: '#15803D' },
  cancelled: { bg: '#FEF2F2', text: '#B91C1C' },
};

export default function ManageOrders() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [filterStatus, setFilterStatus] = useState('all');
  const [expandedId, setExpandedId] = useState(null);

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-all-orders'],
    queryFn: () => api.get('/orders/all').then((r) => r.data),
    refetchInterval: 20_000,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/orders/${id}/status`, { status }),
    onSuccess: (_, { status }) => {
      qc.invalidateQueries(['admin-all-orders']);
      qc.invalidateQueries(['admin-stats']);
      toast.success(`Status updated to "${status.replace('_', ' ')}"`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Update failed'),
  });

  const filtered = filterStatus === 'all' ? orders : orders.filter((o) => o.status === filterStatus);

  const countByStatus = (s) => orders.filter((o) => o.status === s).length;

  return (
    <div style={{ background: 'var(--surface)', minHeight: 'calc(100vh - var(--nav-h))', padding: '2rem 0' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <Link to="/admin" style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Dashboard</Link>
              <span style={{ color: 'var(--text-muted)' }}>/</span>
              <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Orders</span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem' }}>
              {t('admin.manage_orders')}
              <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)', marginLeft: '10px' }}>
                ({orders.length} total)
              </span>
            </h1>
          </div>
        </div>

        {/* Status filter tabs */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <button onClick={() => setFilterStatus('all')} style={{
            background: filterStatus === 'all' ? 'var(--text-primary)' : 'var(--card)',
            color: filterStatus === 'all' ? '#fff' : 'var(--text-secondary)',
            border: '1px solid var(--border)', borderRadius: '99px',
            padding: '5px 14px', fontSize: '13px', fontWeight: 500,
          }}>
            All ({orders.length})
          </button>
          {STATUSES.map((s) => {
            const active = filterStatus === s;
            const colors = STATUS_COLOR[s];
            return (
              <button key={s} onClick={() => setFilterStatus(s)} style={{
                background: active ? colors.text : 'var(--card)',
                color: active ? '#fff' : colors.text,
                border: `1px solid ${active ? colors.text : colors.bg}`,
                borderRadius: '99px', padding: '5px 14px', fontSize: '12px', fontWeight: 600,
              }}>
                {s.replace('_', ' ')} ({countByStatus(s)})
              </button>
            );
          })}
        </div>

        {/* Orders list */}
        {isLoading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading orders...</div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>No orders found.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filtered.map((order) => {
              const colors = STATUS_COLOR[order.status] || STATUS_COLOR.placed;
              const expanded = expandedId === order._id;
              const date = new Date(order.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

              return (
                <div key={order._id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
                  {/* Row */}
                  <div style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                    {/* ID + customer */}
                    <div style={{ flex: '1 1 180px' }}>
                      <p style={{ fontWeight: 700, fontSize: '14px', fontFamily: 'monospace' }}>#{order._id.slice(-8).toUpperCase()}</p>
                      <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{order.user?.name || '—'} · {date}</p>
                    </div>

                    {/* Total */}
                    <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.1rem', color: 'var(--brand)', minWidth: '80px' }}>
                      ${order.totalPrice.toFixed(2)}
                    </p>

                    {/* Payment badge */}
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '99px', padding: '3px 10px', textTransform: 'capitalize' }}>
                      {order.paymentMethod === 'cash' ? '💵 Cash' : '💳 Online'}
                    </span>

                    {/* Status badge */}
                    <span style={{ background: colors.bg, color: colors.text, borderRadius: '99px', padding: '4px 12px', fontSize: '12px', fontWeight: 700, textTransform: 'capitalize', whiteSpace: 'nowrap' }}>
                      {order.status.replace('_', ' ')}
                    </span>

                    {/* Status updater */}
                    <select
                      value={order.status}
                      onChange={(e) => updateMutation.mutate({ id: order._id, status: e.target.value })}
                      disabled={updateMutation.isPending}
                      style={{ padding: '6px 10px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--surface)', fontSize: '13px', color: 'var(--text-primary)', cursor: 'pointer' }}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{t(`status.${s}`)}</option>
                      ))}
                    </select>

                    {/* Expand toggle */}
                    <button onClick={() => setExpandedId(expanded ? null : order._id)} style={{ background: 'transparent', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '5px 10px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {expanded ? '▲ Less' : '▼ Details'}
                    </button>
                  </div>

                  {/* Expanded */}
                  {expanded && (
                    <div style={{ borderTop: '1px solid var(--border)', padding: '1.25rem 1.5rem', background: 'var(--surface)' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        {/* Items */}
                        <div>
                          <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '8px' }}>Items</p>
                          {order.items.map((item, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                              <span>{item.name} × {item.quantity}</span>
                              <span style={{ fontWeight: 600 }}>${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                          ))}
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', fontWeight: 700, paddingTop: '8px', color: 'var(--brand)' }}>
                            <span>Total</span>
                            <span>${order.totalPrice.toFixed(2)}</span>
                          </div>
                        </div>

                        {/* Delivery info */}
                        <div>
                          <p style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: '8px' }}>Delivery</p>
                          <p style={{ fontSize: '13px', marginBottom: '4px' }}>📍 {order.address}</p>
                          <p style={{ fontSize: '13px', marginBottom: '4px' }}>📞 {order.phone}</p>
                          <p style={{ fontSize: '13px', marginBottom: '12px' }}>
                            💳 Payment: <span style={{ color: order.paymentStatus === 'paid' ? '#15803D' : '#B45309', fontWeight: 600 }}>{order.paymentStatus}</span>
                          </p>
                          <OrderTracker status={order.status} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
