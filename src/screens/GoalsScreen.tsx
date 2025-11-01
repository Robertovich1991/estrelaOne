/**
 * Экран целей с созданием, редактированием и отслеживанием прогресса
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { useAppStore } from '../store';
import { GAME_COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, GAME_ICONS } from '../constants/theme';
import { GameCard } from '../components/GameCard';
import { GameButton } from '../components/GameButton';
import { ProgressBar, CircularProgress } from '../components/ProgressBar';
import { Goal } from '../types';
import { 
  formatCurrency, 
  validateAmount, 
  validateDate, 
  getCurrentDateISO,
  calculateGoalProgress,
  isGoalOverdue,
  getDaysUntilDeadline
} from '../utils';

const GoalsScreen: React.FC = () => {
  const { goals, addGoal, updateGoal, deleteGoal, completeGoal, settings } = useAppStore();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    targetAmount: '',
    deadline: getCurrentDateISO().split('T')[0],
  });

  const activeGoals = goals.filter(goal => !goal.isCompleted);
  const completedGoals = goals.filter(goal => goal.isCompleted);

  const handleCreateGoal = () => {
    setFormData({
      title: '',
      targetAmount: '',
      deadline: getCurrentDateISO().split('T')[0],
    });
    setEditingGoal(null);
    setShowCreateModal(true);
  };

  const handleEditGoal = (goal: Goal) => {
    setFormData({
      title: goal.title,
      targetAmount: goal.targetAmount.toString(),
      deadline: goal.deadline.split('T')[0],
    });
    setEditingGoal(goal);
    setShowCreateModal(true);
  };

  const handleSaveGoal = () => {
    // Валидация
    if (!formData.title.trim()) {
      Alert.alert('Ошибка', 'Введите название цели');
      return;
    }

    const amountValidation = validateAmount(formData.targetAmount);
    if (!amountValidation.isValid) {
      Alert.alert('Ошибка', amountValidation.error);
      return;
    }

    const dateValidation = validateDate(formData.deadline);
    if (!dateValidation.isValid) {
      Alert.alert('Ошибка', dateValidation.error);
      return;
    }

    if (editingGoal) {
      // Редактирование существующей цели
      updateGoal(editingGoal.id, {
        title: formData.title.trim(),
        targetAmount: parseFloat(formData.targetAmount),
        deadline: new Date(formData.deadline).toISOString(),
      });
      Alert.alert('Успех', 'Цель обновлена!');
    } else {
      // Создание новой цели
      addGoal({
        title: formData.title.trim(),
        targetAmount: parseFloat(formData.targetAmount),
        deadline: new Date(formData.deadline).toISOString(),
        currentProgress: 0,
      });
      Alert.alert('Успех', 'Новая цель создана!');
    }

    setShowCreateModal(false);
  };

  const handleDeleteGoal = (goal: Goal) => {
    Alert.alert(
      'Удалить цель',
      `Вы уверены, что хотите удалить цель "${goal.title}"?`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: () => deleteGoal(goal.id),
        },
      ]
    );
  };

  const handleCompleteGoal = (goal: Goal) => {
    Alert.alert(
      'Завершить цель',
      `Поздравляем! Вы достигли цели "${goal.title}"!`,
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Завершить',
          onPress: () => completeGoal(goal.id),
        },
      ]
    );
  };

  const renderGoalCard = (goal: Goal, isCompleted: boolean = false) => {
    const progress = calculateGoalProgress(goal);
    const isOverdue = isGoalOverdue(goal);
    const daysLeft = getDaysUntilDeadline(goal);

    return (
      <GameCard 
        key={goal.id} 
        title={`${isCompleted ? '🏆' : '🎯'} ${goal.title}`}
        variant={isCompleted ? 'gold' : isOverdue ? 'danger' : 'purple'}
      >
        <View style={styles.goalContent}>
          {/* Прогресс */}
          <View style={styles.progressSection}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressText}>
                {formatCurrency(goal.currentProgress, settings.currency)} / {formatCurrency(goal.targetAmount, settings.currency)}
              </Text>
              <Text style={styles.progressPercentage}>{Math.round(progress)}%</Text>
            </View>
            
            {isCompleted ? (
              <CircularProgress progress={100} color="gold" size={60} />
            ) : (
              <CircularProgress progress={progress} color="purple" size={60} />
            )}
          </View>

          {/* Прогресс-бар */}
          <ProgressBar
            progress={progress}
            height={12}
            color={isCompleted ? 'gold' : 'purple'}
            animated={settings.animationsEnabled}
          />

          {/* Информация о дедлайне */}
          <View style={styles.deadlineInfo}>
            <Text style={[
              styles.deadlineText,
              { color: isOverdue ? GAME_COLORS.error : GAME_COLORS.textSecondary }
            ]}>
              {isCompleted ? '✅ Завершено' : isOverdue ? '⚠️ Просрочено' : `⏰ ${daysLeft} дней до дедлайна`}
            </Text>
            <Text style={styles.deadlineDate}>
              {formatCurrency(goal.targetAmount - goal.currentProgress, settings.currency)} осталось
            </Text>
          </View>

          {/* Действия */}
          {!isCompleted && (
            <View style={styles.goalActions}>
              <GameButton
                title="✏️ Редактировать"
                onPress={() => handleEditGoal(goal)}
                variant="secondary"
                size="small"
                style={styles.actionButton}
              />
              <GameButton
                title="🏆 Завершить"
                onPress={() => handleCompleteGoal(goal)}
                variant="success"
                size="small"
                style={styles.actionButton}
              />
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDeleteGoal(goal)}
              >
                <Text style={styles.deleteButtonText}>🗑️</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </GameCard>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Заголовок и кнопка создания */}
        <View style={styles.header}>
          <Text style={styles.title}>🎯 Цели и достижения</Text>
          <GameButton
            title="➕ Создать цель"
            onPress={handleCreateGoal}
            variant="primary"
            size="medium"
          />
        </View>

        {/* Статистика целей */}
        <GameCard title="📊 Статистика" variant="emerald">
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Всего целей</Text>
              <Text style={styles.statValue}>{goals.length}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Активных</Text>
              <Text style={[styles.statValue, { color: GAME_COLORS.primary }]}>
                {activeGoals.length}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Завершённых</Text>
              <Text style={[styles.statValue, { color: GAME_COLORS.success }]}>
                {completedGoals.length}
              </Text>
            </View>
          </View>
        </GameCard>

        {/* Активные цели */}
        {activeGoals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🎯 Активные цели</Text>
            {activeGoals.map(goal => renderGoalCard(goal))}
          </View>
        )}

        {/* Завершённые цели */}
        {completedGoals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🏆 Завершённые цели</Text>
            {completedGoals.map(goal => renderGoalCard(goal, true))}
          </View>
        )}

        {/* Пустое состояние */}
        {goals.length === 0 && (
          <GameCard title="🎯 Начните с цели!" variant="gold">
            <Text style={styles.emptyText}>
              Цели помогают мотивировать и планировать ваши финансы.{'\n\n'}
              Создайте первую цель, чтобы начать свой путь к финансовому успеху!
            </Text>
          </GameCard>
        )}
      </ScrollView>

      {/* Модальное окно создания/редактирования цели */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.modalTitle}>
                {editingGoal ? '✏️ Редактировать цель' : '➕ Создать новую цель'}
              </Text>

              {/* Название */}
              <GameCard title="📝 Название цели" variant="emerald">
                <TextInput
                  style={styles.input}
                  value={formData.title}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
                  placeholder="Введите название цели"
                  placeholderTextColor={GAME_COLORS.textSecondary}
                  maxLength={50}
                />
              </GameCard>

              {/* Целевая сумма */}
              <GameCard title="💰 Целевая сумма" variant="purple">
                <TextInput
                  style={styles.input}
                  value={formData.targetAmount}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, targetAmount: text }))}
                  placeholder="Введите сумму"
                  placeholderTextColor={GAME_COLORS.textSecondary}
                  keyboardType="numeric"
                  maxLength={10}
                />
                <Text style={styles.currencyLabel}>{settings.currency}</Text>
              </GameCard>

              {/* Дедлайн */}
              <GameCard title="📅 Дедлайн" variant="gold">
                <TextInput
                  style={styles.input}
                  value={formData.deadline}
                  onChangeText={(text) => setFormData(prev => ({ ...prev, deadline: text }))}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={GAME_COLORS.textSecondary}
                  maxLength={10}
                />
              </GameCard>

              {/* Кнопки */}
              <View style={styles.modalButtons}>
                <GameButton
                  title="❌ Отмена"
                  onPress={() => setShowCreateModal(false)}
                  variant="danger"
                  size="medium"
                  style={styles.modalButton}
                />
                <GameButton
                  title={editingGoal ? '💾 Сохранить' : '➕ Создать'}
                  onPress={handleSaveGoal}
                  variant="success"
                  size="medium"
                  style={styles.modalButton}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: GAME_COLORS.text,
    textShadowColor: 'rgba(255, 215, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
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
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: GAME_COLORS.text,
  },
  section: {
    marginVertical: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.md,
    fontWeight: 'bold',
    color: GAME_COLORS.primary,
    marginBottom: SPACING.sm,
  },
  goalContent: {
    padding: SPACING.xs,
  },
  progressSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  progressInfo: {
    flex: 1,
  },
  progressText: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.text,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  progressPercentage: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.primary,
    fontWeight: 'bold',
  },
  deadlineInfo: {
    marginTop: SPACING.sm,
  },
  deadlineText: {
    fontSize: FONT_SIZES.sm,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  deadlineDate: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
  },
  goalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  deleteButton: {
    padding: SPACING.sm,
    marginLeft: SPACING.sm,
  },
  deleteButtonText: {
    fontSize: FONT_SIZES.lg,
  },
  emptyText: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: GAME_COLORS.background,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    width: '85%',
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: GAME_COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  input: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.text,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderWidth: 2,
    borderColor: GAME_COLORS.primary,
  },
  currencyLabel: {
    fontSize: FONT_SIZES.md,
    color: GAME_COLORS.primary,
    fontWeight: 'bold',
    marginTop: SPACING.sm,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.md,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
});

export default GoalsScreen;
