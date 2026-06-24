import { useTranslation } from 'react-i18next';

const STEPS = ['placed', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];

const STEP_ICONS = {
  placed: '📋',
  confirmed: '✅',
  preparing: '👨‍🍳',
  out_for_delivery: '🛵',
  delivered: '🎉',
};

export default function OrderTracker({ status }) {
  const { t } = useTranslation();
  const currentIndex = STEPS.indexOf(status);
  const isCancelled = status === 'cancelled';

  if (isCancelled) {
    return (
      <div style={{ padding: '1rem', background: '#FEF2F2', borderRadius: 'var(--radius-md)', border: '1px solid #FECACA', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '1.25rem' }}>❌</span>
        <span style={{ fontWeight: 600, color: '#B91C1C' }}>{t('status.cancelled')}</span>
      </div>
    );
  }

  return (
    <div style={{ padding: '1rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', position: 'relative' }}>
        {/* Progress line */}
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          right: '20px',
          height: '3px',
          background: 'var(--border)',
          zIndex: 0,
        }} />
        <div style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          height: '3px',
          width: currentIndex === 0 ? '0%' : `${(currentIndex / (STEPS.length - 1)) * (100 - (40 / (STEPS.length)))}%`,
          background: 'var(--brand)',
          zIndex: 1,
          transition: 'width .5s ease',
        }} />

        {STEPS.map((step, i) => {
          const done = i <= currentIndex;
          const active = i === currentIndex;
          return (
            <div key={step} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', zIndex: 2 }}>
              {/* Circle */}
              <div style={{
                width: '40px', height: '40px', borderRadius: '50%',
                background: done ? 'var(--brand)' : 'var(--card)',
                border: `3px solid ${done ? 'var(--brand)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '18px',
                boxShadow: active ? '0 0 0 4px var(--brand-light)' : 'none',
                transition: 'all .3s',
              }}>
                {done ? <span style={{ fontSize: '16px' }}>{STEP_ICONS[step]}</span>
                  : <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>{i + 1}</span>}
              </div>
              {/* Label */}
              <span style={{
                fontSize: '11px', fontWeight: active ? 700 : 500,
                color: done ? 'var(--brand)' : 'var(--text-muted)',
                textAlign: 'center', lineHeight: 1.3, maxWidth: '70px',
              }}>
                {t(`status.${step}`)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
