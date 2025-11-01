/**
 * Экран для добавления дохода/накопления (Forge Coins)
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
import { MultipleCoins } from '../components/AnimatedCoin';
import { TransactionCategory } from '../types';
import { validateAmount, validateDate, getCurrentDateISO } from '../utils';

const ForgeCoinsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { addTransaction, settings } = useAppStore();
  
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<TransactionCategory>('salary');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getCurrentDateISO().split('T')[0]);
  const [showCoins, setShowCoins] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const incomeCategories: TransactionCategory[] = ['salary', 'freelance', 'investment', 'savings'];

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

    setIsLoading(true);

    try {
      // Добавляем транзакцию
      addTransaction({
        type: 'income',
        amount: parseFloat(amount),
        category,
        note: note.trim() || undefined,
        date: new Date(date).toISOString(),
      });

      // Показываем анимацию монет
      if (settings.animationsEnabled) {
        setShowCoins(true);
        setTimeout(() => setShowCoins(false), 2000);
      }

      // Показываем успешное сообщение
      Alert.alert(
        '🎉 Успех!',
        `Добавлено ${parseFloat(amount).toLocaleString('ru-RU')} ${settings.currency} в категорию "${TRANSACTION_CATEGORIES[category].label}"`,
        [
          {
            text: 'Отлично!',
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
    setCategory('salary');
    setNote('');
    setDate(getCurrentDateISO().split('T')[0]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.container} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Анимированные монеты */}
          {settings.animationsEnabled && (
            <MultipleCoins
              visible={showCoins}
              count={5}
              onAnimationComplete={() => setShowCoins(false)}
            />
          )}

          {/* Заголовок */}
          <GameCard title="⚒️ Forge Coins" variant="gold">
            <Text style={styles.description}>
              Добавьте доход или пополнение в свой сундук с сокровищами!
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
          </GameCard>

          {/* Категория */}
          <GameCard title="📂 Категория" variant="purple">
            <View style={styles.categoryGrid}>
              {incomeCategories.map((cat) => (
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
              title="⚒️ Forge Coins!"
              onPress={handleSubmit}
              variant="success"
              size="medium"
              disabled={isLoading || !amount}
              style={styles.actionButton}
            />
          </View>

          {/* Подсказка */}
          <GameCard title="💡 Подсказка" variant="gold">
            <Text style={styles.tipText}>
              • Используйте категории для лучшей организации{'\n'}
              • Добавляйте заметки для важных транзакций{'\n'}
              • Регулярно отслеживайте свои доходы{'\n'}
              • Ставьте цели для мотивации!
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
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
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

export default ForgeCoinsScreen;
