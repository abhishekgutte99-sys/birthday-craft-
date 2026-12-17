export type ThemeId = 'midnight-gold' | 'retro-polaroid' | 'soft-pastel';

export interface PhotoMemory {
  id: string;
  src: string;
  caption: string;
  date: string;
}

export interface AwesomeReason {
  id: string;
  title: string;
  description: string;
}

export interface GiftData {
  friendName: string;
  nickname: string;
  turningAge: number;
  birthDate: string;
  theme: ThemeId;
  letter: string;
  senderName: string;
  memories: PhotoMemory[];
  reasons: [AwesomeReason, AwesomeReason, AwesomeReason];
  vibeNote: string;
  secretWish: string;
}

export interface ThemePalette {
  id: ThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  bgPage: string;
  bgSurface: string;
  bgElevated: string;
  textPrimary: string;
  textSecondary: string;
  accent: string;
  accentHover: string;
  accentText: string;
  border: string;
  polaroidBg: string;
  polaroidText: string;
  envelopeBody: string;
  envelopeFlap: string;
  envelopeSeal: string;
  letterBg: string;
  letterText: string;
  confettiColors: string[];
  swatchColors: [string, string, string];
}
