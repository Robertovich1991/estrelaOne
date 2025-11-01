/**
 * Экран для добавления расхода (Spend Coins)
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppStore } from '../store';
import { GAME_COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, TRANSACTION_CATEGORIES } from '../constants/theme';
import { GameCard } from '../components/GameCard';
import { GameButton } from '../components/GameButton';
import { TransactionCategory } from '../types';
import { validateAmount, validateDate, getCurrentDateISO } from '../utils';

const SpendCoinsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { addTransaction, settings, balance } = useAppStore();
  
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getCurrentDateISO().split('T')[0]);
  const [isLoading, setIsLoading] = useState(false);

  const expenseCategories: TransactionCategory[] = [
    'food', 'entertainment', 'transport', 'bills', 'health', 'other'
  ];

  const handleSubmit = async () => {
    // Валидация
    const amountValidation = validateAmount(amount);
    if (!amountValidation.isValid) {
      Alert.alert('Ошибка', amountValidation.error);
      return;
    }

    const dateValidation = validateDate(date);
    if (!dateValidation.isValid) {
      Alert.alert('Ошибка', dateValidation.error);
      return;
    }

    const expenseAmount = parseFloat(amount);
    if (expenseAmount > balance) {
      Alert.alert(
        '⚠️ Недостаточно средств',
        `У вас недостаточно монет для этой покупки.\nТекущий баланс: ${balance.toLocaleString('ru-RU')} ${settings.currency}\nНеобходимо: ${expenseAmount.toLocaleString('ru-RU')} ${settings.currency}`,
        [
          { text: 'Отмена', style: 'cancel' },
          { 
            text: 'Потратить всё равно', 
            onPress: () => confirmExpense(expenseAmount),
            style: 'destructive'
          },
        ]
      );
      return;
    }

    confirmExpense(expenseAmount);
  };

  const confirmExpense = async (expenseAmount: number) => {
    setIsLoading(true);

    try {
      // Добавляем транзакцию
      addTransaction({
        type: 'expense',
        amount: expenseAmount,
        category,
        note: note.trim() || undefined,
        date: new Date(date).toISOString(),
      });

      // Показываем успешное сообщение
      Alert.alert(
        '💸 Потрачено!',
        `Потрачено ${expenseAmount.toLocaleString('ru-RU')} ${settings.currency} на "${TRANSACTION_CATEGORIES[category].label}"`,
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось добавить транзакцию');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAmount('');
    setCategory('food');
    setNote('');
    setDate(getCurrentDateISO().split('T')[0]);
  };

  const getQuickAmounts = () => {
    const percentages = [10, 25, 50, 100];
    return percentages.map(p => ({
      label: `${p}%`,
      amount: Math.round((balance * p) / 100),
      percentage: p,
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Заголовок */}
          <GameCard title="💸 Spend Coins" variant="danger">
            <Text style={styles.description}>
              Потратьте монеты на нужные покупки!
            </Text>
            <Text style={styles.balanceText}>
              💰 Доступно: {balance.toLocaleString('ru-RU')} {settings.currency}
            </Text>
          </GameCard>

          {/* Сумма */}
          <GameCard title="💰 Сумма" variant="emerald">
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={setAmount}
                placeholder="Введите сумму"
                placeholderTextColor={GAME_COLORS.textSecondary}
                keyboardType="numeric"
                maxLength={10}
              />
              <Text style={styles.currencyLabel}>{settings.currency}</Text>
            </View>
            {amount && !validateAmount(amount).isValid && (
              <Text style={styles.errorText}>
                {validateAmount(amount).error}
              </Text>
            )}

            {/* Быстрые суммы */}
            {balance > 0 && (
              <View style={styles.quickAmountsContainer}>
                <Text style={styles.quickAmountsLabel}>Быстрый выбор:</Text>
                <View style={styles.quickAmounts}>
                  {getQuickAmounts().map(({ label, amount: quickAmount, percentage }) => (
                    <TouchableOpacity
                      key={percentage}
                      style={[
                        styles.quickAmountButton,
                        amount === quickAmount.toString() && styles.quickAmountButtonActive,
                      ]}
                      onPress={() => setAmount(quickAmount.toString())}
                    >
                      <Text style={[
                        styles.quickAmountText,
                        amount === quickAmount.toString() && styles.quickAmountTextActive,
                      ]}>
                        {label}
                      </Text>
                      <Text style={[
                        styles.quickAmountValue,
                        amount === quickAmount.toString() && styles.quickAmountValueActive,
                      ]}>
                        {quickAmount.toLocaleString('ru-RU')}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
          </GameCard>

          {/* Категория */}
          <GameCard title="📂 Категория" variant="purple">
            <View style={styles.categoryGrid}>
              {expenseCategories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    category === cat && styles.categoryButtonActive,
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={styles.categoryIcon}>
                    {TRANSACTION_CATEGORIES[cat].icon}
                  </Text>
                  <Text style={[
                    styles.categoryLabel,
                    category === cat && styles.categoryLabelActive,
                  ]}>
                    {TRANSACTION_CATEGORIES[cat].label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </GameCard>

          {/* Заметка */}
          <GameCard title="📝 Заметка" variant="dark">
            <TextInput
              style={styles.noteInput}
              value={note}
              onChangeText={setNote}
              placeholder="Добавьте заметку (необязательно)"
              placeholderTextColor={GAME_COLORS.textSecondary}
              multiline
              numberOfLines={3}
              maxLength={200}
            />
            <Text style={styles.characterCount}>
              {note.length}/200
            </Text>
          </GameCard>

          {/* Дата */}
          <GameCard title="📅 Дата" variant="emerald">
            <TextInput
              style={styles.dateInput}
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={GAME_COLORS.textSecondary}
              maxLength={10}
            />
            {date && !validateDate(date).isValid && (
              <Text style={styles.errorText}>
                {validateDate(date).error}
              </Text>
            )}
          </GameCard>

          {/* Предупреждение о балансе */}
          {amount && parseFloat(amount) > balance && (
            <GameCard title="⚠️ Внимание!" variant="danger">
              <Text style={styles.warningText}>
                Эта трата превышает ваш текущий баланс!
                Вы уйдёте в минус на {(parseFloat(amount) - balance).toLocaleString('ru-RU')} {settings.currency}
              </Text>
            </GameCard>
          )}

          {/* Кнопки действий */}
          <View style={styles.actionButtons}>
            <GameButton
              title="🔄 Сбросить"
              onPress={handleReset}
              variant="secondary"
              size="medium"
              style={styles.actionButton}
            />
            <GameButton
              title="💸 Spend Coins!"
              onPress={handleSubmit}
              variant="danger"
              size="medium"
              disabled={isLoading || !amount}
              style={styles.actionButton}
            />
          </View>

          {/* Подсказка */}
          <GameCard title="💡 Советы" variant="gold">
            <Text style={styles.tipText}>
              • Отслеживайте все расходы для лучшего контроля{'\n'}
              • Используйте категории для анализа трат{'\n'}
              • Ставьте лимиты на развлечения{'\n'}
              • Регулярно проверяйте баланс!
            </Text>
          </GameCard>
        </ScrollView>
      </KeyboardAvoidingView>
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
  description: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.sm,
  },
  balanceText: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.primary,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  amountInput: {
    flex: 1,
    fontSize: FONT_SIZES.xl,
    color: GAME_COLORS.text,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    marginRight: SPACING.sm,
    borderWidth: 2,
    borderColor: GAME_COLORS.primary,
  },
  currencyLabel: {
    fontSize: FONT_SIZES.lg,
    color: GAME_COLORS.primary,
    fontWeight: 'bold',
  },
  quickAmountsContainer: {
    marginTop: SPACING.md,
  },
  quickAmountsLabel: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  quickAmounts: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAmountButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: SPACING.sm,
    marginHorizontal: 2,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  quickAmountButtonActive: {
    borderColor: GAME_COLORS.primary,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  quickAmountText: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    fontWeight: 'bold',
  },
  quickAmountTextActive: {
    color: GAME_COLORS.primary,
  },
  quickAmountValue: {
    fontSize: FONT_SIZES.xs,
    color: GAME_COLORS.textSecondary,
  },
  quickAmountValueActive: {
    color: GAME_COLORS.primary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryButton: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryButtonActive: {
    borderColor: GAME_COLORS.primary,
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
  },
  categoryIcon: {
    fontSize: FONT_SIZES.xl,
    marginBottom: SPACING.xs,
  },
  categoryLabel: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    textAlign: 'center',
  },
  categoryLabelActive: {
    color: GAME_COLORS.primary,
    fontWeight: 'bold',
  },
  noteInput: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderWidth: 2,
    borderColor: GAME_COLORS.primary,
    textAlignVertical: 'top',
  },
  characterCount: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    textAlign: 'right',
    marginTop: SPACING.xs,
  },
  dateInput: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderWidth: 2,
    borderColor: GAME_COLORS.primary,
  },
  errorText: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.error,
    marginTop: SPACING.xs,
  },
  warningText: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.text,
    textAlign: 'center',
    lineHeight: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: SPACING.lg,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  tipText: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    lineHeight: 20,
  },
});

export default SpendCoinsScreen;
