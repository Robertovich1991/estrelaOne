/**
 * Игровая карточка с градиентным фоном и тенью
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { GAME_COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../constants/theme';

interface GameCardProps {
  children: React.ReactNode;
  title?: string;
  variant?: 'default' | 'gold' | 'emerald' | 'purple' | 'dark';
  style?: ViewStyle;
  titleStyle?: TextStyle;
}

export const GameCard: React.FC<GameCardProps> = ({
  children,
  title,
  variant = 'default',
  style,
  titleStyle,
}) => {
  const getGradientColors = () => {
    switch (variant) {
      case 'gold':
        return ['#FFD700', '#FFA500'];
      case 'emerald':
        return ['#00C851', '#00A041'];
      case 'purple':
        return ['#9C27B0', '#7B1FA2'];
      case 'dark':
        return ['#2D2D2D', '#1A1A1A'];
      default:
        return ['#2D2D2D', '#1A1A1A'];
    }
  };

  return (
    <View style={[styles.container, style]}>
      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        {title && (
          <Text style={[styles.title, titleStyle]}>{title}</Text>
        )}
        <View style={styles.content}>
          {children}
        </View>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 12,
    borderRadius: BORDER_RADIUS.lg,
    marginVertical: SPACING.sm,
  },
  gradient: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: FONT_SIZES.lg,
    fontWeight: 'bold',
    color: GAME_COLORS.text,
    marginBottom: SPACING.md,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  content: {
    flex: 1,
  },
});
