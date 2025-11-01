/**
 * Главный экран приложения с балансом и быстрыми действиями
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useAppStore } from '../store';
import { GAME_COLORS, SPACING, FONT_SIZES, GAME_ICONS } from '../constants/theme';
import { GameCard } from '../components/GameCard';
import { GameButton } from '../components/GameButton';
import { BalanceDisplay } from '../components/BalanceDisplay';
import { ProgressBar } from '../components/ProgressBar';
import { MultipleCoins } from '../components/AnimatedCoin';
import { formatCurrency, getRelativeDate, groupTransactionsByDate } from '../utils';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { 
    balance, 
    transactions, 
    goals, 
    settings, 
    getStatistics 
  } = useAppStore();
  
  const [showCoins, setShowCoins] = React.useState(false);

  // Получаем статистику
  const stats = getStatistics();
  
  // Получаем активные цели
  const activeGoals = goals.filter(goal => !goal.isCompleted);
  
  // Получаем последние транзакции
  const recentTransactions = transactions
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  // Группируем транзакции по датам
  const groupedTransactions = groupTransactionsByDate(recentTransactions);

  const handleForgeCoins = () => {
    navigation.navigate('ForgeCoins');
  };

  const handleSpendCoins = () => {
    navigation.navigate('SpendCoins');
  };

  const handleViewAllGoals = () => {
    navigation.navigate('Goals' as any);
  };

  const handleViewAllTransactions = () => {
    navigation.navigate('History' as any);
  };

  // Анимация монет при увеличении баланса
  React.useEffect(() => {
    if (stats.totalIncome > 0 && settings.animationsEnabled) {
      setShowCoins(true);
      const timer = setTimeout(() => setShowCoins(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [stats.totalIncome, settings.animationsEnabled]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Анимированные монеты */}
        {settings.animationsEnabled && (
          <MultipleCoins
            visible={showCoins}
            count={3}
            onAnimationComplete={() => setShowCoins(false)}
          />
        )}

        {/* Заголовок */}
        <View style={styles.header}>
          <Text style={styles.title}>🏰 Замок Финансов</Text>
          <Text style={styles.subtitle}>Добро пожаловать в мир денежных приключений!</Text>
        </View>

        {/* Баланс */}
        <BalanceDisplay
          balance={balance}
          currency={settings.currency}
          size="large"
          animated={settings.animationsEnabled}
        />

        {/* Быстрые действия */}
        <GameCard title="⚡ Быстрые действия" variant="gold">
          <View style={styles.actionButtons}>
            <GameButton
              title="⚒️ Forge Coins"
              onPress={handleForgeCoins}
              variant="success"
              size="medium"
              style={styles.actionButton}
            />
            <GameButton
              title="💰 Spend Coins"
              onPress={handleSpendCoins}
              variant="danger"
              size="medium"
              style={styles.actionButton}
            />
          </View>
        </GameCard>

        {/* Статистика */}
        <GameCard title="📊 Статистика" variant="emerald">
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Доходы</Text>
              <Text style={[styles.statValue, { color: GAME_COLORS.success }]}>
                {formatCurrency(stats.totalIncome, settings.currency)}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Расходы</Text>
              <Text style={[styles.statValue, { color: GAME_COLORS.error }]}>
                {formatCurrency(stats.totalExpenses, settings.currency)}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>За месяц</Text>
              <Text style={[styles.statValue, { 
                color: stats.monthlyIncome - stats.monthlyExpenses >= 0 
                  ? GAME_COLORS.success 
                  : GAME_COLORS.error 
              }]}>
                {formatCurrency(stats.monthlyIncome - stats.monthlyExpenses, settings.currency)}
              </Text>
            </View>
          </View>
        </GameCard>

        {/* Активные цели */}
        {activeGoals.length > 0 && (
          <GameCard title="🎯 Активные цели" variant="purple">
            {activeGoals.slice(0, 3).map((goal) => (
              <View key={goal.id} style={styles.goalItem}>
                <View style={styles.goalHeader}>
                  <Text style={styles.goalTitle}>{goal.title}</Text>
                  <Text style={styles.goalAmount}>
                    {formatCurrency(goal.currentProgress, settings.currency)} / {formatCurrency(goal.targetAmount, settings.currency)}
                  </Text>
                </View>
                <ProgressBar
                  progress={(goal.currentProgress / goal.targetAmount) * 100}
                  height={12}
                  color="purple"
                  animated={settings.animationsEnabled}
                />
              </View>
            ))}
            {activeGoals.length > 3 && (
              <GameButton
                title={`Показать все цели (${activeGoals.length})`}
                onPress={handleViewAllGoals}
                variant="secondary"
                size="small"
                style={styles.viewAllButton}
              />
            )}
          </GameCard>
        )}

        {/* Последние транзакции */}
        {recentTransactions.length > 0 && (
          <GameCard title="📜 Последние транзакции" variant="dark">
            {Object.entries(groupedTransactions).map(([date, dayTransactions]) => (
              <View key={date} style={styles.transactionGroup}>
                <Text style={styles.groupDate}>{date}</Text>
                {dayTransactions.map((transaction) => (
                  <View key={transaction.id} style={styles.transactionItem}>
                    <View style={styles.transactionIcon}>
                      <Text style={styles.transactionEmoji}>
                        {transaction.type === 'income' ? '⬆️' : '⬇️'}
                      </Text>
                    </View>
                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionCategory}>
                        {transaction.category}
                      </Text>
                      {transaction.note && (
                        <Text style={styles.transactionNote}>
                          {transaction.note}
                        </Text>
                      )}
                    </View>
                    <Text style={[
                      styles.transactionAmount,
                      { 
                        color: transaction.type === 'income' 
                          ? GAME_COLORS.success 
                          : GAME_COLORS.error 
                      }
                    ]}>
                      {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount, settings.currency)}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
            {transactions.length > 5 && (
              <GameButton
                title={`Показать всю историю (${transactions.length})`}
                onPress={handleViewAllTransactions}
                variant="secondary"
                size="small"
                style={styles.viewAllButton}
              />
            )}
          </GameCard>
        )}

        {/* Пустое состояние */}
        {transactions.length === 0 && (
          <GameCard title="🎮 Начните игру!" variant="gold">
            <Text style={styles.emptyText}>
              Добро пожаловать в мир финансовых приключений!{'\n'}
              Добавьте первую транзакцию, чтобы начать отслеживать свои монеты.
            </Text>
          </GameCard>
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
  header: {
    alignItems: 'center',
    marginVertical: SPACING.lg,
  },
  title: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    color: GAME_COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
    textShadowColor: 'rgba(255, 215, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.textSecondary,
    textAlign: 'center',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: SPACING.xs,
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
    fontWeight: 'bold',
  },
  goalItem: {
    marginBottom: SPACING.md,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  goalTitle: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
    fontWeight: '600',
    flex: 1,
  },
  goalAmount: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    fontWeight: '500',
  },
  transactionGroup: {
    marginBottom: SPACING.md,
  },
  groupDate: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.primary,
    fontWeight: 'bold',
    marginBottom: SPACING.sm,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  transactionIcon: {
    width: 40,
    alignItems: 'center',
  },
  transactionEmoji: {
    fontSize: FONT_SIZES.lg,
  },
  transactionInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  transactionCategory: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
    fontWeight: '500',
  },
  transactionNote: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
  },
  viewAllButton: {
    marginTop: SPACING.md,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
});

export default HomeScreen;
