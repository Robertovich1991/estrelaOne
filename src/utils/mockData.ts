/**
 * Моковые данные для демонстрации приложения
 */

import { Transaction, Goal } from '../types';

// Моковые транзакции
export const mockTransactions: Omit<Transaction, 'id' | 'createdAt'>[] = [
  {
    type: 'income',
    amount: 50000,
    category: 'salary',
    note: 'Зарплата за январь',
    date: '2024-01-15T10:00:00.000Z',
  },
  {
    type: 'income',
    amount: 15000,
    category: 'freelance',
    note: 'Проект по дизайну',
    date: '2024-01-20T14:30:00.000Z',
  },
  {
    type: 'expense',
    amount: 2500,
    category: 'food',
    note: 'Продукты на неделю',
    date: '2024-01-18T09:15:00.000Z',
  },
  {
    type: 'expense',
    amount: 1200,
    category: 'transport',
    note: 'Проезд на месяц',
    date: '2024-01-10T08:00:00.000Z',
  },
  {
    type: 'expense',
    amount: 8500,
    category: 'bills',
    note: 'Коммунальные услуги',
    date: '2024-01-05T12:00:00.000Z',
  },
  {
    type: 'income',
    amount: 8000,
    category: 'investment',
    note: 'Дивиденды от акций',
    date: '2024-01-25T16:45:00.000Z',
  },
  {
    type: 'expense',
    amount: 3200,
    category: 'entertainment',
    note: 'Поход в кино и ресторан',
    date: '2024-01-22T19:30:00.000Z',
  },
  {
    type: 'income',
    amount: 10000,
    category: 'savings',
    note: 'Пополнение накопительного счёта',
    date: '2024-01-28T11:20:00.000Z',
  },
  {
    type: 'expense',
    amount: 1800,
    category: 'health',
    note: 'Визит к стоматологу',
    date: '2024-01-12T15:00:00.000Z',
  },
  {
    type: 'expense',
    amount: 450,
    category: 'food',
    note: 'Кофе и завтрак',
    date: '2024-01-30T10:30:00.000Z',
  },
];

// Моковые цели
export const mockGoals: Omit<Goal, 'id' | 'createdAt' | 'isCompleted'>[] = [
  {
    title: 'Новый ноутбук',
    targetAmount: 80000,
    currentProgress: 35000,
    deadline: '2024-06-15T00:00:00.000Z',
  },
  {
    title: 'Отпуск в Турции',
    targetAmount: 120000,
    currentProgress: 25000,
    deadline: '2024-08-01T00:00:00.000Z',
  },
  {
    title: 'Резервный фонд',
    targetAmount: 200000,
    currentProgress: 75000,
    deadline: '2024-12-31T00:00:00.000Z',
  },
  {
    title: 'Курсы программирования',
    targetAmount: 45000,
    currentProgress: 45000,
    deadline: '2024-03-01T00:00:00.000Z',
  },
];

// Функция для добавления моковых данных
export const addMockData = (store: any) => {
  console.log('🎮 Добавление моковых данных...');
  
  // Добавляем транзакции
  mockTransactions.forEach(transaction => {
    store.addTransaction(transaction);
  });
  
  // Добавляем цели
  mockGoals.forEach(goal => {
    store.addGoal(goal);
  });
  
  console.log('✅ Моковые данные добавлены!');
  console.log(`📊 Добавлено транзакций: ${mockTransactions.length}`);
  console.log(`🎯 Добавлено целей: ${mockGoals.length}`);
};
