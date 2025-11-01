/**
 * Экран настроек приложения
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useAppStore } from '../store';
import { GAME_COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, GAME_ICONS } from '../constants/theme';
import { GameCard } from '../components/GameCard';
import { GameButton } from '../components/GameButton';
import { formatCurrency } from '../utils';
import { addMockData } from '../utils/mockData';

const SettingsScreen: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    resetAllData, 
    transactions, 
    goals, 
    balance,
    getStatistics 
  } = useAppStore();
  
  const [showResetDialog, setShowResetDialog] = useState(false);

  const stats = getStatistics();

  const handleToggleAnimations = (value: boolean) => {
    updateSettings({ animationsEnabled: value });
  };

  const handleCurrencyChange = () => {
    const currencies = ['₽', '$', '€', '£', '¥'];
    const currentIndex = currencies.indexOf(settings.currency);
    const nextIndex = (currentIndex + 1) % currencies.length;
    updateSettings({ currency: currencies[nextIndex] });
  };

  const handleResetData = () => {
    setShowResetDialog(true);
  };

  const confirmResetData = () => {
    Alert.alert(
      '⚠️ Очистить все данные',
      'Вы уверены, что хотите удалить ВСЕ данные? Это действие нельзя отменить!',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить всё',
          style: 'destructive',
          onPress: () => {
            resetAllData();
            setShowResetDialog(false);
            Alert.alert('Готово', 'Все данные удалены');
          },
        },
      ]
    );
  };

  const handleExportData = () => {
    const data = {
      transactions,
      goals,
      settings,
      balance,
      exportDate: new Date().toISOString(),
      version: '1.0.0',
    };
    
    Alert.alert(
      '📤 Экспорт данных',
      'Функция экспорта будет доступна в следующих версиях',
      [{ text: 'OK' }]
    );
  };

  const handleImportData = () => {
    Alert.alert(
      '📥 Импорт данных',
      'Функция импорта будет доступна в следующих версиях',
      [{ text: 'OK' }]
    );
  };

  const handleLoadMockData = () => {
    Alert.alert(
      '🎮 Загрузить демо-данные',
      'Добавить примеры транзакций и целей для демонстрации приложения?',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Загрузить',
          onPress: () => {
            addMockData(useAppStore.getState());
            Alert.alert('Готово', 'Демо-данные загружены!');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Заголовок */}
        <View style={styles.header}>
          <Text style={styles.title}>⚙️ Настройки</Text>
          <Text style={styles.subtitle}>Персонализируйте ваше приложение</Text>
        </View>

        {/* Общие настройки */}
        <GameCard title="🎮 Общие настройки" variant="gold">
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Анимации</Text>
              <Text style={styles.settingDescription}>
                Включить игровые анимации и эффекты
              </Text>
            </View>
            <Switch
              value={settings.animationsEnabled}
              onValueChange={handleToggleAnimations}
              trackColor={{ false: GAME_COLORS.textSecondary, true: GAME_COLORS.primary }}
              thumbColor={settings.animationsEnabled ? '#FFF' : GAME_COLORS.text}
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Валюта</Text>
              <Text style={styles.settingDescription}>
                Выберите валюту для отображения
              </Text>
            </View>
            <TouchableOpacity
              style={styles.currencyButton}
              onPress={handleCurrencyChange}
            >
              <Text style={styles.currencyText}>{settings.currency}</Text>
              <Text style={styles.currencyArrow}>→</Text>
            </TouchableOpacity>
          </View>
        </GameCard>

        {/* Статистика */}
        <GameCard title="📊 Статистика" variant="emerald">
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>💰</Text>
              <Text style={styles.statLabel}>Баланс</Text>
              <Text style={[styles.statValue, { 
                color: balance >= 0 ? GAME_COLORS.success : GAME_COLORS.error 
              }]}>
                {formatCurrency(balance, settings.currency)}
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>📈</Text>
              <Text style={styles.statLabel}>Доходы</Text>
              <Text style={[styles.statValue, { color: GAME_COLORS.success }]}>
                {formatCurrency(stats.totalIncome, settings.currency)}
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>📉</Text>
              <Text style={styles.statLabel}>Расходы</Text>
              <Text style={[styles.statValue, { color: GAME_COLORS.error }]}>
                {formatCurrency(stats.totalExpenses, settings.currency)}
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>📝</Text>
              <Text style={styles.statLabel}>Транзакций</Text>
              <Text style={styles.statValue}>
                {transactions.length}
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>🎯</Text>
              <Text style={styles.statLabel}>Целей</Text>
              <Text style={styles.statValue}>
                {goals.length}
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>🏆</Text>
              <Text style={styles.statLabel}>Завершено</Text>
              <Text style={[styles.statValue, { color: GAME_COLORS.success }]}>
                {goals.filter(g => g.isCompleted).length}
              </Text>
            </View>
          </View>
        </GameCard>

        {/* Данные */}
        <GameCard title="💾 Управление данными" variant="purple">
          <GameButton
            title="🎮 Загрузить демо-данные"
            onPress={handleLoadMockData}
            variant="primary"
            size="medium"
            style={styles.dataButton}
          />
          <GameButton
            title="📤 Экспорт данных"
            onPress={handleExportData}
            variant="secondary"
            size="medium"
            style={styles.dataButton}
          />
          <GameButton
            title="📥 Импорт данных"
            onPress={handleImportData}
            variant="secondary"
            size="medium"
            style={styles.dataButton}
          />
          <GameButton
            title="🗑️ Очистить все данные"
            onPress={handleResetData}
            variant="danger"
            size="medium"
            style={styles.dataButton}
          />
        </GameCard>

        {/* О приложении */}
        <GameCard title="ℹ️ О приложении" variant="dark">
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Версия</Text>
            <Text style={styles.aboutValue}>1.0.0</Text>
          </View>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Разработчик</Text>
            <Text style={styles.aboutValue}>Game Finance Team</Text>
          </View>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Тема</Text>
            <Text style={styles.aboutValue}>Игровая финансовая система</Text>
          </View>
          <View style={styles.aboutItem}>
            <Text style={styles.aboutLabel}>Хранилище</Text>
            <Text style={styles.aboutValue}>AsyncStorage (локальное)</Text>
          </View>
        </GameCard>

        {/* Подсказки */}
        <GameCard title="💡 Советы" variant="gold">
          <Text style={styles.tipsText}>
            • Регулярно отслеживайте свои доходы и расходы{'\n'}
            • Ставьте реалистичные финансовые цели{'\n'}
            • Используйте категории для лучшего анализа{'\n'}
            • Экспортируйте данные для резервного копирования{'\n'}
            • Включите анимации для лучшего опыта
          </Text>
        </GameCard>

        {/* Контакты */}
        <GameCard title="📞 Поддержка" variant="emerald">
          <Text style={styles.supportText}>
            Если у вас есть вопросы или предложения, свяжитесь с нами:
          </Text>
          <View style={styles.contactItem}>
            <Text style={styles.contactIcon}>📧</Text>
            <Text style={styles.contactText}>support@gamefinance.app</Text>
          </View>
          <View style={styles.contactItem}>
            <Text style={styles.contactIcon}>🌐</Text>
            <Text style={styles.contactText}>www.gamefinance.app</Text>
          </View>
        </GameCard>
      </ScrollView>

      {/* Диалог сброса данных */}
      {showResetDialog && (
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogContent}>
            <Text style={styles.dialogTitle}>⚠️ Подтверждение</Text>
            <Text style={styles.dialogMessage}>
              Вы действительно хотите удалить все данные? Это действие нельзя отменить!
            </Text>
            <View style={styles.dialogButtons}>
              <GameButton
                title="Отмена"
                onPress={() => setShowResetDialog(false)}
                variant="secondary"
                size="small"
                style={styles.dialogButton}
              />
              <GameButton
                title="Удалить"
                onPress={confirmResetData}
                variant="danger"
                size="small"
                style={styles.dialogButton}
              />
            </View>
          </View>
        </View>
      )}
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
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingInfo: {
    flex: 1,
    marginRight: SPACING.md,
  },
  settingLabel: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  settingDescription: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
  },
  currencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  currencyText: {
    fontSize: FONT_SIZES.lg,
    color: GAME_COLORS.primary,
    fontWeight: 'bold',
    marginRight: SPACING.xs,
  },
  currencyArrow: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  statIcon: {
    fontSize: FONT_SIZES.xxl,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  statValue: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: GAME_COLORS.text,
  },
  dataButton: {
    marginBottom: SPACING.md,
  },
  aboutItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  aboutLabel: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.textSecondary,
  },
  aboutValue: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
    fontWeight: '600',
  },
  tipsText: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    lineHeight: 20,
  },
  supportText: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.textSecondary,
    marginBottom: SPACING.md,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  contactIcon: {
    fontSize: FONT_SIZES.md,
    marginRight: SPACING.sm,
  },
  contactText: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
  },
  dialogOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialogContent: {
    backgroundColor: GAME_COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    margin: SPACING.lg,
    borderWidth: 2,
    borderColor: GAME_COLORS.primary,
  },
  dialogTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: GAME_COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  dialogMessage: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
    lineHeight: 20,
  },
  dialogButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  dialogButton: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
});

export default SettingsScreen;
