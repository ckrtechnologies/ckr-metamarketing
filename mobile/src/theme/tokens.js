// CKR Meta Marketing — Design Tokens (synced with frontend/src/index.css)

export const colors = {
  // Neutral surfaces
  bgScreen: '#f8fafc',
  bgSurface: '#ffffff',
  bgSubtle: '#f1f5f9',
  bgHover: '#f8fafc',
  bgActive: '#e2e8f0',

  // Hairline borders
  borderSubtle: '#f1f5f9',
  borderDefault: '#e2e8f0',
  borderStrong: '#94a3b8',

  // Typography & ink
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#94a3b8',
  textInverse: '#ffffff',

  // WhatsApp Official Emerald Brand
  primary: '#00a884',
  primaryDark: '#008f70',
  primaryBg: '#e6f7f3',

  // Semantic accents
  info: '#2563eb',
  infoBg: '#eff6ff',
  indigo: '#4f46e5',
  indigoBg: '#eef2ff',
  warning: '#d97706',
  warningBg: '#fffbeb',
  danger: '#dc2626',
  dangerBg: '#fef2f2',
  purple: '#7c3aed',
  purpleBg: '#f5f3ff',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const radii = {
  sm: 6,
  md: 10,
  lg: 14,
  pill: 999,
};

export const sizing = {
  appBarHeight: 56,
  tabBarHeight: 60,
  bottomCtaHeight: 72,
  keyboardCtaGap: 12,
  touchMin: 44,
};

export const typography = {
  title: { fontSize: 20, fontWeight: '700', color: colors.textPrimary },
  subtitle: { fontSize: 16, fontWeight: '600', color: colors.textPrimary },
  body: { fontSize: 14, fontWeight: '400', color: colors.textPrimary },
  caption: { fontSize: 12, fontWeight: '500', color: colors.textSecondary },
  micro: { fontSize: 11, fontWeight: '600', color: colors.textMuted },
};

export const theme = {
  color: {
    'bg-screen': colors.bgScreen,
    'bg-surface': colors.bgSurface,
    'bg-subtle': colors.bgSubtle,
    primary: colors.primary,
    'primary-dark': colors.primaryDark,
    'primary-bg': colors.primaryBg,
    'text-primary': colors.textPrimary,
    'text-secondary': colors.textSecondary,
    'text-muted': colors.textMuted,
    border: colors.borderDefault,
    danger: colors.danger,
  },
  spacing,
  radii,
  sizing,
  typography,
};

export default theme;
