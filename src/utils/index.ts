/**
 * Утилиты для работы с данными и форматированием
 */

import { Transaction, Goal, TransactionCategory } from '../types';

// Форматирование валюты
export const formatCurrency = (amount: number, currency: string = '₽'): string => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace('RUB', currency);
};

// Форматирование даты
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
};

// Форматирование времени
export const formatTime = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

// Форматирование даты и времени
export const formatDateTime = (dateString: string): string => {
  return `${formatDate(dateString)} ${formatTime(dateString)}`;
};

// Генерация уникального ID
export const generateId = (): string => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

// Получение текущей даты в ISO формате
export const getCurrentDateISO = (): string => {
  return new Date().toISOString();
};

// Получение начала месяца
export const getMonthStart = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = date.getMonth();
  return new Date(year, month, 1).toISOString();
};

// Получение конца месяца
export const getMonthEnd = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = date.getMonth();
  return new Date(year, month + 1, 0, 23, 59, 59).toISOString();
};

// Проверка, является ли дата сегодняшней
export const isToday = (dateString: string): boolean => {
  const today = new Date();
  const date = new Date(dateString);
  return (
    today.getDate() === date.getDate() &&
    today.getMonth() === date.getMonth() &&
    today.getFullYear() === date.getFullYear()
  );
};

// Проверка, является ли дата вчерашней
export const isYesterday = (dateString: string): boolean => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const date = new Date(dateString);
  return (
    yesterday.getDate() === date.getDate() &&
    yesterday.getMonth() === date.getMonth() &&
    yesterday.getFullYear() === date.getFullYear()
  );
};

// Получение относительного времени (сегодня, вчера, дата)
export const getRelativeDate = (dateString: string): string => {
  if (isToday(dateString)) {
    return 'Сегодня';
  }
  if (isYesterday(dateString)) {
    return 'Вчера';
  }
  return formatDate(dateString);
};

// Группировка транзакций по дате
export const groupTransactionsByDate = (transactions: Transaction[]) => {
  const groups: { [key: string]: Transaction[] } = {};
  
  transactions.forEach(transaction => {
    const date = getRelativeDate(transaction.date);
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(transaction);
  });
  
  // Сортируем транзакции внутри каждой группы по времени (новые сверху)
  Object.keys(groups).forEach(date => {
    groups[date].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  });
  
  return groups;
};

// Сортировка транзакций
export const sortTransactions = (transactions: Transaction[], sortBy: 'date' | 'amount' = 'date', order: 'asc' | 'desc' = 'desc') => {
  return [...transactions].sort((a, b) => {
    let comparison = 0;
    
    if (sortBy === 'date') {
      comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
    } else if (sortBy === 'amount') {
      comparison = a.amount - b.amount;
    }
    
    return order === 'asc' ? comparison : -comparison;
  });
};

// Фильтрация транзакций
export const filterTransactions = (
  transactions: Transaction[],
  filters: {
    category?: TransactionCategory | 'all';
    type?: 'income' | 'expense' | 'all';
    searchQuery?: string;
    dateFrom?: string;
    dateTo?: string;
  }
): Transaction[] => {
  return transactions.filter(transaction => {
    // Фильтр по категории
    if (filters.category && filters.category !== 'all' && transaction.category !== filters.category) {
      return false;
    }
    
    // Фильтр по типу
    if (filters.type && filters.type !== 'all' && transaction.type !== filters.type) {
      return false;
    }
    
    // Фильтр по поисковому запросу
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      const matchesNote = transaction.note?.toLowerCase().includes(query);
      const matchesCategory = transaction.category.toLowerCase().includes(query);
      if (!matchesNote && !matchesCategory) {
        return false;
      }
    }
    
    // Фильтр по дате
    if (filters.dateFrom && transaction.date < filters.dateFrom) {
      return false;
    }
    if (filters.dateTo && transaction.date > filters.dateTo) {
      return false;
    }
    
    return true;
  });
};

// Вычисление прогресса цели
export const calculateGoalProgress = (goal: Goal): number => {
  return Math.min((goal.currentProgress / goal.targetAmount) * 100, 100);
};

// Проверка, просрочена ли цель
export const isGoalOverdue = (goal: Goal): boolean => {
  return !goal.isCompleted && new Date(goal.deadline) < new Date();
};

// Получение дней до дедлайна цели
export const getDaysUntilDeadline = (goal: Goal): number => {
  const now = new Date();
  const deadline = new Date(goal.deadline);
  const diffTime = deadline.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Валидация суммы
export const validateAmount = (amount: string): { isValid: boolean; error?: string } => {
  const num = parseFloat(amount);
  
  if (isNaN(num)) {
    return { isValid: false, error: 'Введите корректную сумму' };
  }
  
  if (num <= 0) {
    return { isValid: false, error: 'Сумма должна быть больше 0' };
  }
  
  if (num > 1000000) {
    return { isValid: false, error: 'Сумма слишком большая' };
  }
  
  return { isValid: true };
};

// Валидация даты
export const validateDate = (dateString: string): { isValid: boolean; error?: string } => {
  const date = new Date(dateString);
  
  if (isNaN(date.getTime())) {
    return { isValid: false, error: 'Введите корректную дату' };
  }
  
  const now = new Date();
  const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const oneYearFromNow = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
  
  if (date < oneYearAgo) {
    return { isValid: false, error: 'Дата не может быть раньше года назад' };
  }
  
  if (date > oneYearFromNow) {
    return { isValid: false, error: 'Дата не может быть позже года вперед' };
  }
  
  return { isValid: true };
};

// Получение иконки для категории
export const getCategoryIcon = (category: TransactionCategory): string => {
  const icons: Record<TransactionCategory, string> = {
    salary: '💼',
    freelance: '💻',
    investment: '📈',
    savings: '🐷',
    food: '🍔',
    entertainment: '🎮',
    transport: '🚗',
    bills: '📋',
    health: '🏥',
    other: '📦',
  };
  
  return icons[category] || '📦';
};

// Получение названия категории
export const getCategoryLabel = (category: TransactionCategory): string => {
  const labels: Record<TransactionCategory, string> = {
    salary: 'Зарплата',
    freelance: 'Фриланс',
    investment: 'Инвестиции',
    savings: 'Накопления',
    food: 'Еда',
    entertainment: 'Развлечения',
    transport: 'Транспорт',
    bills: 'Счета',
    health: 'Здоровье',
    other: 'Другое',
  };
  
  return labels[category] || 'Другое';
};
