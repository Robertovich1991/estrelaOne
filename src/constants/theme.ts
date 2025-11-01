/**
 * Игровая цветовая палитра и тема
 */

import { GameColors } from '../types';

// Основная игровая палитра
export const GAME_COLORS: GameColors = {
  primary: '#FFFFFF', // Белый (было золотой)
  secondary: '#00C851', // Изумрудный
  accent: '#9C27B0', // Фиолетовый
  background: '#1A1A1A', // Тёмный фон
  surface: '#2D2D2D', // Светлая поверхность
  text: '#FFFFFF', // Белый текст
  textSecondary: '#B0B0B0', // Серый текст
  success: '#FFFFFF', // Белый для доходов (было зелёный)
  error: '#F44336', // Красный для расходов
  warning: '#FFFFFF', // Белый для предупреждений (было оранжевый)
};

// Дополнительные цвета для градиентов
export const GRADIENT_COLORS = {
  goldGradient: ['#FFD700', '#FFA500'],
  emeraldGradient: ['#00C851', '#00A041'],
  purpleGradient: ['#9C27B0', '#7B1FA2'],
  darkGradient: ['#2D2D2D', '#1A1A1A'],
};

// Размеры и отступы
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

export const FONT_SIZES = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

// Иконки и эмодзи для игровой эстетики
export const GAME_ICONS = {
  coin: '🪙',
  treasure: '💰',
  gem: '💎',
  star: '⭐',
  trophy: '🏆',
  fire: '🔥',
  lightning: '⚡',
  shield: '🛡️',
  sword: '⚔️',
  castle: '🏰',
  diamond: '💠',
  crown: '👑',
  medal: '🏅',
  rocket: '🚀',
  target: '🎯',
};

// Категории транзакций с иконками
export const TRANSACTION_CATEGORIES = {
  salary: { icon: '💼', label: 'Зарплата' },
  freelance: { icon: '💻', label: 'Фриланс' },
  investment: { icon: '📈', label: 'Инвестиции' },
  savings: { icon: '🐷', label: 'Накопления' },
  food: { icon: '🍔', label: 'Еда' },
  entertainment: { icon: '🎮', label: 'Развлечения' },
  transport: { icon: '🚗', label: 'Транспорт' },
  bills: { icon: '📋', label: 'Счета' },
  health: { icon: '🏥', label: 'Здоровье' },
  other: { icon: '📦', label: 'Другое' },
};

// Настройки по умолчанию
export const DEFAULT_SETTINGS = {
  animationsEnabled: true,
  currency: '₽',
  locale: 'ru-RU',
  theme: 'dark' as const,
};

// Анимационные настройки
export const ANIMATION_CONFIG = {
  duration: 300,
  springConfig: {
    damping: 15,
    stiffness: 150,
  },
  coinJumpDuration: 1000,
  coinJumpHeight: 50,
};
