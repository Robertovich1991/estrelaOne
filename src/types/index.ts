/**
 * Основные типы для игрового приложения учёта доходов и расходов
 */

// Типы транзакций
export type TransactionType = 'income' | 'expense';
export type TransactionCategory = 
  | 'salary' 
  | 'freelance' 
  | 'investment' 
  | 'savings'
  | 'food' 
  | 'entertainment' 
  | 'transport' 
  | 'bills' 
  | 'health' 
  | 'other';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: TransactionCategory;
  note?: string;
  date: string; // ISO string
  createdAt: string; // ISO string
}

// Типы целей
export interface Goal {
  id: string;
  title: string;
  targetAmount: number;
  currentProgress: number;
  deadline: string; // ISO string
  createdAt: string; // ISO string
  isCompleted: boolean;
  completedAt?: string; // ISO string
}

// Настройки приложения
export interface AppSettings {
  animationsEnabled: boolean;
  currency: string;
  locale: string;
  theme: 'light' | 'dark';
}

// Состояние приложения
export interface AppState {
  balance: number;
  transactions: Transaction[];
  goals: Goal[];
  settings: AppSettings;
}

// Пропсы для навигации
export type RootStackParamList = {
  MainTabs: undefined;
  ForgeCoins: undefined;
  SpendCoins: undefined;
  GoalDetail: { goalId: string };
  EditTransaction: { transactionId: string };
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  Goals: undefined;
  Settings: undefined;
};

// Пропсы для компонентов
export interface TransactionItemProps {
  transaction: Transaction;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transactionId: string) => void;
}

export interface GoalItemProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
  onDelete: (goalId: string) => void;
}

// Фильтры для истории
export interface HistoryFilters {
  category: TransactionCategory | 'all';
  type: TransactionType | 'all';
  dateFrom?: string;
  dateTo?: string;
  searchQuery?: string;
}

// Статистика
export interface Statistics {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  categoryBreakdown: Record<TransactionCategory, number>;
}

// Анимационные пропсы
export interface AnimationProps {
  enabled: boolean;
  duration?: number;
}

// Цветовая палитра игровой темы
export interface GameColors {
  primary: string; // Золотой
  secondary: string; // Изумрудный
  accent: string; // Фиолетовый
  background: string; // Тёмный фон
  surface: string; // Светлая поверхность
  text: string; // Основной текст
  textSecondary: string; // Вторичный текст
  success: string; // Зелёный для доходов
  error: string; // Красный для расходов
  warning: string; // Жёлтый для предупреждений
}
