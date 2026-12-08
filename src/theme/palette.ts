export interface ThemePalette {
  isDark: boolean;
  bg: string;
  card: string;
  cardElevated: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  primaryTextOnPrimary: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  warningSoft: string;
  success: string;
  successSoft: string;
  inputBg: string;
}

export function getThemePalette(colorScheme: 'light' | 'dark' | null | undefined): ThemePalette {
  const isDark = colorScheme === 'dark';
  if (isDark) {
    return {
      isDark: true,
      bg: '#0b1120',
      card: '#131c2e',
      cardElevated: '#1c2840',
      border: '#263449',
      text: '#f8fafc',
      textMuted: '#94a3b8',
      primary: '#3b82f6',
      primarySoft: 'rgba(59, 130, 246, 0.18)',
      primaryTextOnPrimary: '#ffffff',
      danger: '#f87171',
      dangerSoft: 'rgba(248, 113, 113, 0.18)',
      warning: '#fbbf24',
      warningSoft: 'rgba(251, 191, 36, 0.18)',
      success: '#34d399',
      successSoft: 'rgba(52, 211, 153, 0.18)',
      inputBg: '#0f172a',
    };
  }

  return {
    isDark: false,
    bg: '#f1f5f9',
    card: '#ffffff',
    cardElevated: '#f8fafc',
    border: '#e2e8f0',
    text: '#0f172a',
    textMuted: '#64748b',
    primary: '#1d4ed8',
    primarySoft: '#dbeafe',
    primaryTextOnPrimary: '#ffffff',
    danger: '#dc2626',
    dangerSoft: '#fee2e2',
    warning: '#d97706',
    warningSoft: '#fef3c7',
    success: '#059669',
    successSoft: '#d1fae5',
    inputBg: '#f8fafc',
  };
}
