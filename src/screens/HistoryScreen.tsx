/**
 * Экран истории транзакций с фильтрами и поиском
 */

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { useAppStore } from '../store';
import { GAME_COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, TRANSACTION_CATEGORIES } from '../constants/theme';
import { GameCard } from '../components/GameCard';
import { GameButton } from '../components/GameButton';
import { Transaction, TransactionCategory, TransactionType } from '../types';
import { 
  formatCurrency, 
  formatDate, 
  getRelativeDate, 
  groupTransactionsByDate,
  filterTransactions 
} from '../utils';

const HistoryScreen: React.FC = () => {
  const { transactions, deleteTransaction, settings } = useAppStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TransactionCategory | 'all'>('all');
  const [selectedType, setSelectedType] = useState<TransactionType | 'all'>('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');

  // Фильтрация и сортировка транзакций
  const filteredTransactions = useMemo(() => {
    let filtered = filterTransactions(transactions, {
      category: selectedCategory === 'all' ? undefined : selectedCategory,
      type: selectedType === 'all' ? undefined : selectedType,
      searchQuery: searchQuery.trim() || undefined,
    });

    // Сортировка
    filtered = [...filtered].sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      } else {
        return b.amount - a.amount;
      }
    });

    return filtered;
  }, [transactions, selectedCategory, selectedType, searchQuery, sortBy]);

  // Группировка по датам
  const groupedTransactions = useMemo(() => {
    return groupTransactionsByDate(filteredTransactions);
  }, [filteredTransactions]);

  const handleDeleteTransaction = (transaction: Transaction) => {
    Alert.alert(
      'Удалить транзакцию',
      `Вы уверены, что хотите удалить транзакцию "${transaction.note || TRANSACTION_CATEGORIES[transaction.category].label}"?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => deleteTransaction(transaction.id),
        },
      ]
    );
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedType('all');
    setSortBy('date');
  };

  const renderTransactionItem = ({ item }: { item: Transaction }) => (
    <View style={styles.transactionItem}>
      <View style={styles.transactionIcon}>
        <Text style={styles.transactionEmoji}>
          {item.type === 'income' ? '⬆️' : '⬇️'}
        </Text>
      </View>
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionCategory}>
          {TRANSACTION_CATEGORIES[item.category].icon} {TRANSACTION_CATEGORIES[item.category].label}
        </Text>
        {item.note && (
          <Text style={styles.transactionNote}>{item.note}</Text>
        )}
        <Text style={styles.transactionDate}>
          {formatDate(item.date)}
        </Text>
      </View>
      <View style={styles.transactionAmount}>
        <Text style={[
          styles.amountText,
          { 
            color: item.type === 'income' 
              ? GAME_COLORS.success 
              : GAME_COLORS.error 
          }
        ]}>
          {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount, settings.currency)}
        </Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteTransaction(item)}
        >
          <Text style={styles.deleteButtonText}>🗑️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderGroupHeader = (date: string, transactions: Transaction[]) => (
    <View style={styles.groupHeader}>
      <Text style={styles.groupDate}>{date}</Text>
      <Text style={styles.groupCount}>
        {transactions.length} {transactions.length === 1 ? 'транзакция' : 'транзакций'}
      </Text>
    </View>
  );

  const renderEmptyState = () => (
    <GameCard title="📜 История пуста" variant="dark">
      <Text style={styles.emptyText}>
        {transactions.length === 0 
          ? 'У вас пока нет транзакций. Добавьте первую, чтобы начать отслеживать свои финансы!'
          : 'По вашему запросу ничего не найдено. Попробуйте изменить фильтры.'
        }
      </Text>
    </GameCard>
  );

  const allCategories: (TransactionCategory | 'all')[] = ['all', ...Object.keys(TRANSACTION_CATEGORIES) as TransactionCategory[]];
  const allTypes: (TransactionType | 'all')[] = ['all', 'income', 'expense'];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Поиск */}
        <GameCard title="🔍 Поиск" variant="emerald">
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Поиск по заметкам или категориям..."
            placeholderTextColor={GAME_COLORS.textSecondary}
          />
        </GameCard>

        {/* Фильтры */}
        <GameCard title="🔧 Фильтры" variant="purple">
          {/* Категория */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Категория:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
              {allCategories.map((category) => (
                <TouchableOpacity
                  key={category}
                  style={[
                    styles.filterButton,
                    selectedCategory === category && styles.filterButtonActive,
                  ]}
                  onPress={() => setSelectedCategory(category)}
                >
                  <Text style={[
                    styles.filterButtonText,
                    selectedCategory === category && styles.filterButtonTextActive,
                  ]}>
                    {category === 'all' ? 'Все' : TRANSACTION_CATEGORIES[category].label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Тип */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Тип:</Text>
            <View style={styles.typeFilters}>
              {allTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.filterButton,
                    selectedType === type && styles.filterButtonActive,
                  ]}
                  onPress={() => setSelectedType(type)}
                >
                  <Text style={[
                    styles.filterButtonText,
                    selectedType === type && styles.filterButtonTextActive,
                  ]}>
                    {type === 'all' ? 'Все' : type === 'income' ? 'Доходы' : 'Расходы'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Сортировка */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Сортировка:</Text>
            <View style={styles.sortFilters}>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  sortBy === 'date' && styles.filterButtonActive,
                ]}
                onPress={() => setSortBy('date')}
              >
                <Text style={[
                  styles.filterButtonText,
                  sortBy === 'date' && styles.filterButtonTextActive,
                ]}>
                  По дате
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.filterButton,
                  sortBy === 'amount' && styles.filterButtonActive,
                ]}
                onPress={() => setSortBy('amount')}
              >
                <Text style={[
                  styles.filterButtonText,
                  sortBy === 'amount' && styles.filterButtonTextActive,
                ]}>
                  По сумме
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Сброс фильтров */}
          <GameButton
            title="🔄 Сбросить фильтры"
            onPress={handleClearFilters}
            variant="secondary"
            size="small"
            style={styles.clearFiltersButton}
          />
        </GameCard>

        {/* Статистика */}
        <GameCard title="📊 Статистика" variant="gold">
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Всего транзакций</Text>
              <Text style={styles.statValue}>{filteredTransactions.length}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Показано</Text>
              <Text style={styles.statValue}>
                {filteredTransactions.length} из {transactions.length}
              </Text>
            </View>
          </View>
        </GameCard>

        {/* Список транзакций */}
        {filteredTransactions.length > 0 ? (
          Object.entries(groupedTransactions).map(([date, dayTransactions]) => (
            <View key={date}>
              {renderGroupHeader(date, dayTransactions)}
              <GameCard variant="dark">
                {dayTransactions.map((transaction) => (
                  <View key={transaction.id}>
                    {renderTransactionItem({ item: transaction })}
                    {transaction.id !== dayTransactions[dayTransactions.length - 1].id && (
                      <View style={styles.separator} />
                    )}
                  </View>
                ))}
              </GameCard>
            </View>
          ))
        ) : (
          renderEmptyState()
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GAME_COLORS.background,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  searchInput: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderWidth: 2,
    borderColor: GAME_COLORS.primary,
  },
  filterSection: {
    marginBottom: SPACING.md,
  },
  filterLabel: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    marginBottom: SPACING.sm,
    fontWeight: '600',
  },
  filterScroll: {
    flexDirection: 'row',
  },
  typeFilters: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sortFilters: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filterButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterButtonActive: {
    borderColor: GAME_COLORS.primary,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  filterButtonText: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: GAME_COLORS.primary,
    fontWeight: 'bold',
  },
  clearFiltersButton: {
    marginTop: SPACING.md,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  statValue: {
    fontSize: FONT_SIZES.lg,
    color: GAME_COLORS.text,
    fontWeight: 'bold',
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
  },
  groupDate: {
    fontSize: FONT_SIZES.lg,
    color: GAME_COLORS.primary,
    fontWeight: 'bold',
  },
  groupCount: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  transactionIcon: {
    width: 50,
    alignItems: 'center',
  },
  transactionEmoji: {
    fontSize: FONT_SIZES.xl,
  },
  transactionInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  transactionCategory: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
    fontWeight: '600',
  },
  transactionNote: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    marginTop: 2,
  },
  transactionDate: {
    fontSize: FONT_SIZES.xs,
    color: GAME_COLORS.textSecondary,
    marginTop: 2,
  },
  transactionAmount: {
    alignItems: 'flex-end',
  },
  amountText: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  deleteButton: {
    padding: SPACING.xs,
  },
  deleteButtonText: {
    fontSize: FONT_SIZES.md,
  },
  separator: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: SPACING.xs,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default HistoryScreen;
