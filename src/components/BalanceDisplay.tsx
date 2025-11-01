/**
 * Отображение баланса с игровой эстетикой
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { GAME_COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, GAME_ICONS } from '../constants/theme';
import { formatCurrency } from '../utils';

interface BalanceDisplayProps {
  balance: number;
  currency?: string;
  showIcon?: boolean;
  size?: 'small' | 'medium' | 'large';
  animated?: boolean;
}

export const BalanceDisplay: React.FC<BalanceDisplayProps> = ({
  balance,
  currency = '₽',
  showIcon = true,
  size = 'medium',
  animated = true,
}) => {
  const pulseAnim = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (animated && balance > 0) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();

      return () => pulse.stop();
    }
  }, [balance, animated, pulseAnim]);

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          fontSize: FONT_SIZES.lg,
          iconSize: FONT_SIZES.md,
          padding: SPACING.md,
        };
      case 'large':
        return {
          fontSize: FONT_SIZES.xxxl,
          iconSize: FONT_SIZES.xl,
          padding: SPACING.xl,
        };
      default:
        return {
          fontSize: FONT_SIZES.xxl,
          iconSize: FONT_SIZES.lg,
          padding: SPACING.lg,
        };
    }
  };

  const sizeStyles = getSizeStyles();

  const getBalanceColor = () => {
    if (balance > 0) return GAME_COLORS.success;
    if (balance < 0) return GAME_COLORS.error;
    return GAME_COLORS.text;
  };

  const getBalanceIcon = () => {
    if (balance > 1000) return GAME_ICONS.treasure;
    if (balance > 0) return GAME_ICONS.coin;
    return GAME_ICONS.diamond;
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ scale: animated ? pulseAnim : 1 }],
        },
      ]}
    >
      <LinearGradient
        colors={['#FFD700', '#FFA500']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradient,
          {
            padding: sizeStyles.padding,
          },
        ]}
      >
        <View style={styles.content}>
          {showIcon && (
            <Text style={[styles.icon, { fontSize: sizeStyles.iconSize }]}>
              {getBalanceIcon()}
            </Text>
          )}
          <View style={styles.balanceContainer}>
            <Text style={[styles.label, { fontSize: sizeStyles.fontSize * 0.4 }]}>
              БАЛАНС
            </Text>
            <Text
              style={[
                styles.balance,
                {
                  fontSize: sizeStyles.fontSize,
                  color: getBalanceColor(),
                },
              ]}
            >
              {formatCurrency(balance, currency)}
            </Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 16,
    borderRadius: BORDER_RADIUS.xl,
    marginVertical: SPACING.md,
  },
  gradient: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 3,
    borderColor: '#FFF',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: SPACING.md,
  },
  balanceContainer: {
    alignItems: 'center',
  },
  label: {
    color: '#FFF',
    fontWeight: 'bold',
    letterSpacing: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    marginBottom: SPACING.xs,
  },
  balance: {
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
});
