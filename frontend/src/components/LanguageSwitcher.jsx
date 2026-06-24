import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher({ style = {} }) {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const toggle = () => {
    const next = isAr ? 'en' : 'ar';
    i18n.changeLanguage(next);
    localStorage.setItem('lang', next);
    document.dir = next === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = next;
  };

  return (
    <button
      onClick={toggle}
      title={isAr ? 'Switch to English' : 'التبديل إلى العربية'}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)', padding: '6px 12px',
        fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)',
        cursor: 'pointer', transition: 'background .15s',
        ...style,
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'var(--brand-light)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'var(--surface)'}
    >
      <span style={{ fontSize: '16px' }}>{isAr ? '🇺🇸' : '🇸🇦'}</span>
      <span>{isAr ? 'English' : 'عربي'}</span>
    </button>
  );
}
