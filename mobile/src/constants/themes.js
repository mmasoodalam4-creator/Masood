export const ACCENT_COLORS = [
  { id: 'violet', label: 'Violet', primary: '#7C3AED', light: '#EDE9FE', dark: '#5B21B6' },
  { id: 'blue',   label: 'Blue',   primary: '#2563EB', light: '#DBEAFE', dark: '#1D4ED8' },
  { id: 'emerald',label: 'Emerald',primary: '#059669', light: '#D1FAE5', dark: '#047857' },
  { id: 'rose',   label: 'Rose',   primary: '#E11D48', light: '#FFE4E6', dark: '#BE123C' },
  { id: 'amber',  label: 'Amber',  primary: '#D97706', light: '#FEF3C7', dark: '#B45309' },
  { id: 'cyan',   label: 'Cyan',   primary: '#0891B2', light: '#CFFAFE', dark: '#0E7490' },
  { id: 'pink',   label: 'Pink',   primary: '#DB2777', light: '#FCE7F3', dark: '#BE185D' },
  { id: 'indigo', label: 'Indigo', primary: '#4338CA', light: '#E0E7FF', dark: '#3730A3' },
];

export const buildTheme = (mode = 'light', accentId = 'violet') => {
  const accent = ACCENT_COLORS.find(a => a.id === accentId) || ACCENT_COLORS[0];

  const base = {
    accent,
    success: '#10B981', danger: '#EF4444', warning: '#F59E0B',
    income: '#10B981', expense: '#EF4444',
    gradientStart: accent.primary, gradientEnd: accent.dark,
    chartColors: ['#7C3AED','#10B981','#F59E0B','#EF4444','#3B82F6','#EC4899','#14B8A6','#F97316'],
  };

  if (mode === 'dark' || mode === 'amoled') {
    const bg = mode === 'amoled' ? '#000000' : '#0B0F19';
    const card = mode === 'amoled' ? '#0D0D0D' : '#141824';
    const border = mode === 'amoled' ? '#1A1A1A' : '#1E2535';
    return {
      ...base, mode, bg, card, cardBorder: border,
      text: '#F1F5F9', textSecondary: '#94A3B8', textMuted: '#475569',
      inputBg: card, inputBorder: border,
      tabBar: card, tabBarBorder: border,
      separator: border, shadow: 'rgba(0,0,0,0.4)', overlay: 'rgba(0,0,0,0.75)',
      income: '#34D399', expense: '#F87171', success: '#34D399', danger: '#F87171',
      chartColors: ['#A78BFA','#34D399','#FBBF24','#F87171','#60A5FA','#F472B6','#2DD4BF','#FB923C'],
    };
  }

  return {
    ...base, mode: 'light',
    bg: '#F8FAFC', card: '#FFFFFF', cardBorder: '#F1F5F9',
    text: '#0F172A', textSecondary: '#64748B', textMuted: '#94A3B8',
    inputBg: '#F8FAFC', inputBorder: '#E2E8F0',
    tabBar: '#FFFFFF', tabBarBorder: '#E2E8F0',
    separator: '#F1F5F9', shadow: 'rgba(0,0,0,0.06)', overlay: 'rgba(0,0,0,0.5)',
  };
};

export const THEME_MODES = [
  { id: 'light',  label: 'Light',  emoji: '☀️' },
  { id: 'dark',   label: 'Dark',   emoji: '🌙' },
  { id: 'amoled', label: 'AMOLED', emoji: '⚫' },
];
