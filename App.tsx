/**
 * Game Finance App - Игровое приложение для учёта доходов и расходов
 * 
 * @format
 */

import React, { Suspense } from 'react';
import { StatusBar, View, Text, ActivityIndicator } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';
import { GAME_COLORS } from './src/constants/theme';

// Компонент загрузки
const LoadingScreen: React.FC = () => (
  <View style={{
    flex: 1,
    backgroundColor: GAME_COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  }}>
    <Text style={{
      fontSize: 24,
      color: GAME_COLORS.primary,
      fontWeight: 'bold',
      marginBottom: 20,
    }}>
      🏰 Замок Финансов
    </Text>
    <ActivityIndicator size="large" color={GAME_COLORS.primary} />
    <Text style={{
      fontSize: 16,
      color: GAME_COLORS.textSecondary,
      marginTop: 20,
    }}>
      Загрузка...
    </Text>
  </View>
);

function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar 
          barStyle="light-content" 
          backgroundColor={GAME_COLORS.background}
        />
        <Suspense fallback={<LoadingScreen />}>
          <AppNavigator />
        </Suspense>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
