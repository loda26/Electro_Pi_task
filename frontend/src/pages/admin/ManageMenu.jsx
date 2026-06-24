import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const CATEGORIES = ['burger', 'pizza', 'drinks', 'desserts', 'sides'];

const EMPTY_FORM = {
  name: '', nameAr: '', description: '', descriptionAr: '',
  price: '', image: '', category: 'burger', available: true,
};

const inputStyle = {
  width: '100%', padding: '9px 12px', fontSize: '13px',
  border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)',
  background: 'var(--surface)', color: 'var(--text-primary)',
  outline: 'none',
};

const Label = ({ children }) => (
  <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, marginBottom: '5px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.04em' }}>
    {children}
  </label>
);

export default function ManageMenu() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filterCat, setFilterCat] = useState('all');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['admin-menu'],
    queryFn: () => api.get('/menu').then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data) => api.post('/menu', data),
    onSuccess: () => { qc.invalidateQueries(['admin-menu']); toast.success('Item created!'); closeForm(); },
    onError: (err) => toast.error(err.response?.data?.message || 'Error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/menu/${id}`, data),
    onSuccess: () => { qc.invalidateQueries(['admin-menu']); toast.success('Item updated!'); closeForm(); },
    onError: (err) => toast.error(err.response?.data?.message || 'Error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/menu/${id}`),
    onSuccess: () => { qc.invalidateQueries(['admin-menu']); toast.success('Item deleted!'); },
    onError: (err) => toast.error(err.response?.data?.message || 'Error'),
  });

  const openCreate = () => { setEditItem(null); setForm(EMPTY_FORM); setShowForm(true); };
  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name, nameAr: item.nameAr || '',
      description: item.description || '', descriptionAr: item.descriptionAr || '',
      price: item.price, image: item.image, category: item.category, available: item.available,
    });
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditItem(null); setForm(EMPTY_FORM); };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.image) { toast.error('Name, price and image are required'); return; }
    const payload = { ...form, price: parseFloat(form.price) };
    if (editItem) updateMutation.mutate({ id: editItem._id, data: payload });
    else createMutation.mutate(payload);
  };

  const handleDelete = (item) => {
    if (!window.confirm(`${t('admin.confirm_delete')} "${item.name}"?`)) return;
    deleteMutation.mutate(item._id);
  };

  const filtered = filterCat === 'all' ? items : items.filter((i) => i.category === filterCat);
  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div style={{ padding: '2rem 1.5rem', maxWidth: '1100px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Link to="/admin" style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Dashboard</Link>
            <span style={{ color: 'var(--text-muted)' }}>/</span>
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{t('admin.manage_menu')}</span>
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem' }}>
            {t('admin.manage_menu')}
          </h1>
        </div>
        <button onClick={openCreate} style={{ background: 'var(--brand)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', padding: '10px 20px', fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          + {t('admin.add_item')}
        </button>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {['all', ...CATEGORIES].map((c) => (
          <button key={c} onClick={() => setFilterCat(c)} style={{
            background: filterCat === c ? 'var(--brand)' : 'var(--card)',
            color: filterCat === c ? '#fff' : 'var(--text-secondary)',
            border: '1px solid var(--border)', borderRadius: '99px',
            padding: '5px 14px', fontSize: '13px', fontWeight: 500,
            ...(filterCat === c ? { borderColor: 'var(--brand)' } : {}),
          }}>
            {c.charAt(0).toUpperCase() + c.slice(1)} {c === 'all' ? `(${items.length})` : `(${items.filter(i => i.category === c).length})`}
          </button>
        ))}
      </div>

      {/* Table */}
      {isLoading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading...</div>
      ) : (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}>
                {['Item', 'Category', 'Price', 'Available', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '.04em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>No items found.</td></tr>
              ) : filtered.map((item) => (
                <tr key={item._id} style={{ borderBottom: '1px solid var(--border)' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--surface)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img src={item.image} alt={item.name} style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', flexShrink: 0 }}
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'; }} />
                      <div>
                        <p style={{ fontWeight: 600, fontSize: '14px' }}>{item.name}</p>
                        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.nameAr}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ background: 'var(--brand-light)', color: 'var(--brand-dark)', borderRadius: '99px', padding: '3px 10px', fontSize: '12px', fontWeight: 600 }}>
                      {item.category}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--brand)' }}>${item.price.toFixed(2)}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%',
                      background: item.available ? '#22c55e' : '#ef4444', marginRight: '6px'
                    }} />
                    <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{item.available ? 'Yes' : 'No'}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => openEdit(item)} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '5px 12px', fontSize: '13px', fontWeight: 500 }}>
                        Edit
                      </button>
                      <button onClick={() => handleDelete(item)} disabled={deleteMutation.isPending} style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', borderRadius: 'var(--radius-sm)', padding: '5px 12px', fontSize: '13px', fontWeight: 500 }}>
                        {t('admin.delete_item')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Modal Form ── */}
      {showForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.45)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={(e) => { if (e.target === e.currentTarget) closeForm(); }}>
          <div style={{ background: 'var(--card)', borderRadius: 'var(--radius-xl)', padding: '2rem', width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem' }}>
                {editItem ? t('admin.edit_item') : t('admin.add_item')}
              </h2>
              <button onClick={closeForm} style={{ background: 'transparent', border: 'none', fontSize: '20px', color: 'var(--text-muted)', lineHeight: 1 }}>×</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <Label>{t('admin.name_en')} *</Label>
                  <input value={form.name} onChange={set('name')} placeholder="Classic Burger" required style={inputStyle} />
                </div>
                <div>
                  <Label>{t('admin.name_ar')}</Label>
                  <input value={form.nameAr} onChange={set('nameAr')} placeholder="برجر كلاسيك" style={{ ...inputStyle, direction: 'rtl' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <Label>{t('admin.desc_en')}</Label>
                  <textarea value={form.description} onChange={set('description')} placeholder="Juicy beef patty..." rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
                </div>
                <div>
                  <Label>{t('admin.desc_ar')}</Label>
                  <textarea value={form.descriptionAr} onChange={set('descriptionAr')} placeholder="باتي لحم بقري..." rows={3} style={{ ...inputStyle, resize: 'vertical', direction: 'rtl' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <Label>{t('admin.price')} *</Label>
                  <input type="number" step="0.01" min="0" value={form.price} onChange={set('price')} placeholder="8.99" required style={inputStyle} />
                </div>
                <div>
                  <Label>{t('admin.category')}</Label>
                  <select value={form.category} onChange={set('category')} style={inputStyle}>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <Label>{t('admin.image_url')} *</Label>
                <input value={form.image} onChange={set('image')} placeholder="https://..." required style={inputStyle} />
                {form.image && (
                  <img src={form.image} alt="preview" style={{ marginTop: '8px', height: '80px', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                    onError={(e) => { e.target.style.display = 'none'; }} />
                )}
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                <input type="checkbox" checked={form.available} onChange={set('available')} style={{ width: '16px', height: '16px', accentColor: 'var(--brand)' }} />
                {t('admin.available')}
              </label>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                <button type="button" onClick={closeForm} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '10px 20px', fontSize: '14px', fontWeight: 600 }}>
                  {t('admin.cancel')}
                </button>
                <button type="submit" disabled={isSaving} style={{ background: isSaving ? 'var(--text-muted)' : 'var(--brand)', color: '#fff', border: 'none', borderRadius: 'var(--radius-md)', padding: '10px 24px', fontSize: '14px', fontWeight: 700 }}>
                  {isSaving ? 'Saving...' : t('admin.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
