/**
 * Zustand store для управления состоянием игрового приложения
 */

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  Transaction, 
  Goal, 
  AppSettings, 
  TransactionType, 
  TransactionCategory,
  Statistics 
} from '../types';
import { DEFAULT_SETTINGS } from '../constants/theme';

// Состояние приложения
interface AppStore {
  // Данные
  transactions: Transaction[];
  goals: Goal[];
  settings: AppSettings;
  
  // Вычисляемые значения
  balance: number;
  
  // Действия для транзакций
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  getTransactionsByCategory: (category: TransactionCategory | 'all') => Transaction[];
  getTransactionsByType: (type: TransactionType | 'all') => Transaction[];
  
  // Действия для целей
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'isCompleted'>) => void;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  updateGoalProgress: (id: string, amount: number) => void;
  completeGoal: (id: string) => void;
  
  // Действия для настроек
  updateSettings: (updates: Partial<AppSettings>) => void;
  resetAllData: () => void;
  
  // Статистика
  getStatistics: () => Statistics;
  getMonthlyStatistics: (month: string) => Statistics;
}

// Утилиты для работы с датами
const getCurrentDate = () => new Date().toISOString();
const getCurrentMonth = () => new Date().toISOString().slice(0, 7); // YYYY-MM

// Функция для вычисления баланса
const calculateBalance = (transactions: Transaction[]): number => {
  return transactions.reduce((total, transaction) => {
    return transaction.type === 'income' 
      ? total + transaction.amount 
      : total - transaction.amount;
  }, 0);
};

// Функция для вычисления статистики
const calculateStatistics = (transactions: Transaction[], month?: string): Statistics => {
  let filteredTransactions = transactions;
  
  if (month) {
    filteredTransactions = transactions.filter(
      t => t.date.slice(0, 7) === month
    );
  }
  
  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const totalExpenses = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const categoryBreakdown: Record<TransactionCategory, number> = {
    salary: 0,
    freelance: 0,
    investment: 0,
    savings: 0,
    food: 0,
    entertainment: 0,
    transport: 0,
    bills: 0,
    health: 0,
    other: 0,
  };
  
  filteredTransactions.forEach(transaction => {
    categoryBreakdown[transaction.category] += transaction.amount;
  });
  
  return {
    totalIncome,
    totalExpenses,
    netBalance: totalIncome - totalExpenses,
    monthlyIncome: totalIncome,
    monthlyExpenses: totalExpenses,
    categoryBreakdown,
  };
};

// Создание store
export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // Начальное состояние
      transactions: [],
      goals: [],
      settings: DEFAULT_SETTINGS,
      balance: 0,
      
      // Действия для транзакций
      addTransaction: (transactionData) => {
        const newTransaction: Transaction = {
          ...transactionData,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          createdAt: getCurrentDate(),
        };
        
        set((state) => {
          const newTransactions = [...state.transactions, newTransaction];
          return {
            transactions: newTransactions,
            balance: calculateBalance(newTransactions),
          };
        });
      },
      
      updateTransaction: (id, updates) => {
        set((state) => {
          const updatedTransactions = state.transactions.map(t =>
            t.id === id ? { ...t, ...updates } : t
          );
          return {
            transactions: updatedTransactions,
            balance: calculateBalance(updatedTransactions),
          };
        });
      },
      
      deleteTransaction: (id) => {
        set((state) => {
          const filteredTransactions = state.transactions.filter(t => t.id !== id);
          return {
            transactions: filteredTransactions,
            balance: calculateBalance(filteredTransactions),
          };
        });
      },
      
      getTransactionsByCategory: (category) => {
        const { transactions } = get();
        return category === 'all' 
          ? transactions 
          : transactions.filter(t => t.category === category);
      },
      
      getTransactionsByType: (type) => {
        const { transactions } = get();
        return type === 'all' 
          ? transactions 
          : transactions.filter(t => t.type === type);
      },
      
      // Действия для целей
      addGoal: (goalData) => {
        const newGoal: Goal = {
          ...goalData,
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          createdAt: getCurrentDate(),
          isCompleted: false,
        };
        
        set((state) => ({
          goals: [...state.goals, newGoal],
        }));
      },
      
      updateGoal: (id, updates) => {
        set((state) => ({
          goals: state.goals.map(g =>
            g.id === id ? { ...g, ...updates } : g
          ),
        }));
      },
      
      deleteGoal: (id) => {
        set((state) => ({
          goals: state.goals.filter(g => g.id !== id),
        }));
      },
      
      updateGoalProgress: (id, amount) => {
        set((state) => ({
          goals: state.goals.map(g => {
            if (g.id === id) {
              const newProgress = Math.min(g.currentProgress + amount, g.targetAmount);
              const isCompleted = newProgress >= g.targetAmount;
              return {
                ...g,
                currentProgress: newProgress,
                isCompleted,
                completedAt: isCompleted ? getCurrentDate() : undefined,
              };
            }
            return g;
          }),
        }));
      },
      
      completeGoal: (id) => {
        set((state) => ({
          goals: state.goals.map(g =>
            g.id === id 
              ? { ...g, isCompleted: true, completedAt: getCurrentDate() }
              : g
          ),
        }));
      },
      
      // Действия для настроек
      updateSettings: (updates) => {
        set((state) => ({
          settings: { ...state.settings, ...updates },
        }));
      },
      
      resetAllData: () => {
        set({
          transactions: [],
          goals: [],
          balance: 0,
          settings: DEFAULT_SETTINGS,
        });
      },
      
      // Статистика
      getStatistics: () => {
        const { transactions } = get();
        return calculateStatistics(transactions);
      },
      
      getMonthlyStatistics: (month) => {
        const { transactions } = get();
        return calculateStatistics(transactions, month);
      },
    }),
    {
      name: 'game-finance-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        transactions: state.transactions,
        goals: state.goals,
        settings: state.settings,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Пересчитываем баланс после восстановления из хранилища
          state.balance = calculateBalance(state.transactions);
        }
      },
    }
  )
);
