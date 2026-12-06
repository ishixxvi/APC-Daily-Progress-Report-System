import { loadFont as loadOrbitron } from '@remotion/google-fonts/Orbitron';
import { loadFont as loadOutfit } from '@remotion/google-fonts/Outfit';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';

const orbitron = loadOrbitron('normal', {
  weights: ['600', '700', '800'],
  subsets: ['latin'],
});

const outfit = loadOutfit('normal', {
  weights: ['500', '600', '700'],
  subsets: ['latin'],
});

const inter = loadInter('normal', {
  weights: ['400', '500', '600', '700', '800'],
  subsets: ['latin'],
});

const jetbrainsMono = loadJetBrainsMono('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

export const FONTS = {
  tech: orbitron.fontFamily,
  display: outfit.fontFamily,
  sans: inter.fontFamily,
  mono: jetbrainsMono.fontFamily,
};

export const COLORS = {
  obsidianBg: '#0B0B0C',
  headerBand: '#111214',
  headerBar: '#0F1013',
  cardBg: '#141416',
  cardAltBg: '#18191D',
  surfaceBg: '#1B1C20',
  surfaceHover: '#232429',
  gold: '#E5B85C',
  goldLight: '#F7E192',
  goldMid: '#CCA43B',
  goldDark: '#C29720',
  goldDeep: '#8F6B13',
  border: '#383A44',
  innerBorder: '#32343E',
  rowBorder: '#343640',
  controlBorder: '#3E404C',
  textPrimary: '#F4F4F6',
  textSecondary: '#D4D4D8',
  textMuted: '#A1A1AA',
  textDim: '#71717A',
  emeraldText: '#6EE7B7',
  emeraldBg: 'rgba(6, 78, 59, 0.55)',
  emeraldBorder: 'rgba(16, 185, 129, 0.45)',
  roseText: '#FDA4AF',
  roseBg: 'rgba(136, 19, 55, 0.55)',
  roseBorder: 'rgba(244, 63, 94, 0.45)',
} as const;

export const GOLD_GRADIENT = 'linear-gradient(135deg, #F7E192 0%, #E5B85C 52%, #C29720 100%)';
export const GOLD_BTN_GRADIENT = 'linear-gradient(180deg, #E5B85C 0%, #CCA43B 50%, #B5891C 100%)';
export const GOLD_HAIRLINE_GRADIENT = 'linear-gradient(90deg, #8F6B13 0%, #E5B85C 50%, #8F6B13 100%)';
