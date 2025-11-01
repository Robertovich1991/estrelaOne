/**
 * Игровой прогресс-бар для целей
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { GAME_COLORS, SPACING, BORDER_RADIUS, FONT_SIZES } from '../constants/theme';

interface ProgressBarProps {
  progress: number; // 0-100
  height?: number;
  showPercentage?: boolean;
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
  color?: 'gold' | 'emerald' | 'purple';
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  height = 20,
  showPercentage = true,
  showLabel = false,
  label,
  animated = true,
  color = 'gold',
}) => {
  const progressAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (animated) {
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 1000,
        useNativeDriver: false,
      }).start();
    } else {
      progressAnim.setValue(progress);
    }
  }, [progress, animated]);

  const getGradientColors = () => {
    switch (color) {
      case 'emerald':
        return ['#00C851', '#00A041'];
      case 'purple':
        return ['#9C27B0', '#7B1FA2'];
      default:
        return ['#FFD700', '#FFA500'];
    }
  };

  const getProgressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      {showLabel && label && (
        <Text style={styles.label}>{label}</Text>
      )}
      
      <View style={[styles.track, { height }]}>
        <Animated.View
          style={[
            styles.progress,
            {
              height,
              width: getProgressWidth,
            },
          ]}
        >
          <LinearGradient
            colors={getGradientColors()}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.gradient}
          />
        </Animated.View>
      </View>
      
      {showPercentage && (
        <Text style={styles.percentage}>
          {Math.round(progress)}%
        </Text>
      )}
    </View>
  );
};

// Круговой прогресс-бар
interface CircularProgressProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  showPercentage?: boolean;
  color?: 'gold' | 'emerald' | 'purple';
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  progress,
  size = 120,
  strokeWidth = 8,
  showPercentage = true,
  color = 'gold',
}) => {
  const progressAnim = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 1500,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  const getStrokeColor = () => {
    switch (color) {
      case 'emerald':
        return '#00C851';
      case 'purple':
        return '#9C27B0';
      default:
        return '#FFD700';
    }
  };

  const strokeDashoffset = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: [circumference, 0],
    extrapolate: 'clamp',
  });

  return (
    <View style={[styles.circularContainer, { width: size, height: size }]}>
      <View style={styles.circularTrack}>
        <Animated.View
          style={[
            styles.circularProgress,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: getStrokeColor(),
              borderTopColor: 'transparent',
              borderRightColor: 'transparent',
              transform: [
                {
                  rotate: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['-90deg', '270deg'],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            },
          ]}
        />
      </View>
      
      {showPercentage && (
        <View style={styles.percentageContainer}>
          <Text style={styles.circularPercentage}>
            {Math.round(progress)}%
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.sm,
  },
  label: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.textSecondary,
    marginBottom: SPACING.xs,
    fontWeight: '500',
  },
  track: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  progress: {
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
    borderRadius: BORDER_RADIUS.full,
  },
  percentage: {
    fontSize: FONT_SIZES.sm,
    color: GAME_COLORS.text,
    textAlign: 'center',
    marginTop: SPACING.xs,
    fontWeight: 'bold',
  },
  circularContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  circularTrack: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 9999,
    borderWidth: 8,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  circularProgress: {
    position: 'absolute',
  },
  percentageContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circularPercentage: {
    fontSize: FONT_SIZES.lg,
    color: GAME_COLORS.text,
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
});
