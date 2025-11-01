/**
 * Анимированная монета для эффектов при добавлении дохода
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { GAME_ICONS } from '../constants/theme';

interface AnimatedCoinProps {
  visible: boolean;
  onAnimationComplete?: () => void;
  startPosition?: { x: number; y: number };
  endPosition?: { x: number; y: number };
}

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const AnimatedCoin: React.FC<AnimatedCoinProps> = ({
  visible,
  onAnimationComplete,
  startPosition = { x: screenWidth / 2 - 25, y: screenHeight / 2 },
  endPosition = { x: screenWidth / 2 - 25, y: screenHeight / 2 - 100 },
}) => {
  const translateY = React.useRef(new Animated.Value(startPosition.y)).current;
  const translateX = React.useRef(new Animated.Value(startPosition.x)).current;
  const scale = React.useRef(new Animated.Value(1)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;
  const rotation = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      // Сброс анимации
      translateY.setValue(startPosition.y);
      translateX.setValue(startPosition.x);
      scale.setValue(0.5);
      opacity.setValue(0);
      rotation.setValue(0);

      // Последовательность анимаций
      const animation = Animated.sequence([
        // Появление и подпрыгивание
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1.2,
            duration: 200,
            useNativeDriver: true,
          }),
        ]),
        
        // Прыжок вверх
        Animated.parallel([
          Animated.spring(translateY, {
            toValue: endPosition.y,
            tension: 100,
            friction: 8,
            useNativeDriver: true,
          }),
          Animated.timing(rotation, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ]),
        
        // Падение вниз
        Animated.spring(translateY, {
          toValue: startPosition.y + 50,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        
        // Исчезновение
        Animated.parallel([
          Animated.timing(opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 0.3,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ]);

      animation.start(() => {
        if (onAnimationComplete) {
          onAnimationComplete();
        }
      });
    }
  }, [visible, startPosition, endPosition, onAnimationComplete]);

  const rotationInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '720deg'],
  });

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      style={[
        styles.coin,
        {
          transform: [
            { translateX },
            { translateY },
            { scale },
            { rotate: rotationInterpolate },
          ],
          opacity,
        },
      ]}
    >
      <Text style={styles.coinIcon}>{GAME_ICONS.coin}</Text>
    </Animated.View>
  );
};

// Компонент для множественных монет
interface MultipleCoinsProps {
  visible: boolean;
  count?: number;
  onAnimationComplete?: () => void;
}

export const MultipleCoins: React.FC<MultipleCoinsProps> = ({
  visible,
  count = 5,
  onAnimationComplete,
}) => {
  const [completedCoins, setCompletedCoins] = React.useState(0);

  const handleCoinComplete = () => {
    setCompletedCoins(prev => {
      const newCount = prev + 1;
      if (newCount >= count && onAnimationComplete) {
        onAnimationComplete();
      }
      return newCount;
    });
  };

  React.useEffect(() => {
    if (visible) {
      setCompletedCoins(0);
    }
  }, [visible]);

  const getRandomPosition = (index: number) => {
    const centerX = screenWidth / 2;
    const centerY = screenHeight / 2;
    const radius = 50 + index * 10;
    const angle = (index * 360 / count) * (Math.PI / 180);
    
    return {
      start: {
        x: centerX + Math.cos(angle) * radius - 25,
        y: centerY + Math.sin(angle) * radius,
      },
      end: {
        x: centerX + Math.cos(angle) * (radius + 100) - 25,
        y: centerY + Math.sin(angle) * (radius + 100),
      },
    };
  };

  return (
    <View style={styles.container}>
      {Array.from({ length: count }, (_, index) => {
        const positions = getRandomPosition(index);
        return (
          <AnimatedCoin
            key={index}
            visible={visible}
            startPosition={positions.start}
            endPosition={positions.end}
            onAnimationComplete={handleCoinComplete}
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  coin: {
    position: 'absolute',
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  coinIcon: {
    fontSize: 40,
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
});
