/**
 * Основная навигация приложения
 */

import React, { Suspense } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, ActivityIndicator, View } from 'react-native';
import { GAME_COLORS, GAME_ICONS } from '../constants/theme';
import { RootStackParamList, MainTabParamList } from '../types';

// Импорты экранов
const HomeScreen = React.lazy(() => import('../screens/HomeScreen'));
const HistoryScreen = React.lazy(() => import('../screens/HistoryScreen'));
const GoalsScreen = React.lazy(() => import('../screens/GoalsScreen'));
const SettingsScreen = React.lazy(() => import('../screens/SettingsScreen'));
const ForgeCoinsScreen = React.lazy(() => import('../screens/ForgeCoinsScreen'));
const SpendCoinsScreen = React.lazy(() => import('../screens/SpendCoinsScreen'));

// Компонент загрузки для Suspense
const ScreenLoader: React.FC = () => (
  <View style={{
    flex: 1,
    backgroundColor: GAME_COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  }}>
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

// Обёртки для ленивых компонентов
const LazyHomeScreen = () => (
  <Suspense fallback={<ScreenLoader />}>
    <HomeScreen />
  </Suspense>
);

const LazyHistoryScreen = () => (
  <Suspense fallback={<ScreenLoader />}>
    <HistoryScreen />
  </Suspense>
);

const LazyGoalsScreen = () => (
  <Suspense fallback={<ScreenLoader />}>
    <GoalsScreen />
  </Suspense>
);

const LazySettingsScreen = () => (
  <Suspense fallback={<ScreenLoader />}>
    <SettingsScreen />
  </Suspense>
);

const LazyForgeCoinsScreen = () => (
  <Suspense fallback={<ScreenLoader />}>
    <ForgeCoinsScreen />
  </Suspense>
);

const LazySpendCoinsScreen = () => (
  <Suspense fallback={<ScreenLoader />}>
    <SpendCoinsScreen />
  </Suspense>
);

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Иконки для табов
const TabIcon: React.FC<{ icon: string; focused: boolean }> = ({ icon, focused }) => (
  <Text style={{ 
    fontSize: 24, 
    opacity: focused ? 1 : 0.6,
    color: focused ? GAME_COLORS.primary : GAME_COLORS.textSecondary,
  }}>
    {icon}
  </Text>
);

// Bottom Tab Navigator
const MainTabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: GAME_COLORS.background,
          borderTopColor: GAME_COLORS.primary,
          borderTopWidth: 2,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: GAME_COLORS.primary,
        tabBarInactiveTintColor: GAME_COLORS.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: 'bold',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={LazyHomeScreen}
        options={{
          tabBarLabel: 'Главная',
          tabBarIcon: ({ focused }) => <TabIcon icon={GAME_ICONS.castle} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="History"
        component={LazyHistoryScreen}
        options={{
          tabBarLabel: 'История',
          tabBarIcon: ({ focused }) => <TabIcon icon={GAME_ICONS.treasure} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Goals"
        component={LazyGoalsScreen}
        options={{
          tabBarLabel: 'Цели',
          tabBarIcon: ({ focused }) => <TabIcon icon={GAME_ICONS.target} focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={LazySettingsScreen}
        options={{
          tabBarLabel: 'Настройки',
          tabBarIcon: ({ focused }) => <TabIcon icon={GAME_ICONS.shield} focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
};

// Root Stack Navigator
export const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: GAME_COLORS.background,
            borderBottomColor: GAME_COLORS.primary,
            borderBottomWidth: 2,
          },
          headerTintColor: GAME_COLORS.text,
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 20,
          },
          headerBackTitleVisible: false,
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ForgeCoins"
          component={LazyForgeCoinsScreen}
          options={{
            title: '⚒️ Forge Coins',
            headerTitleAlign: 'center',
          }}
        />
        <Stack.Screen
          name="SpendCoins"
          component={LazySpendCoinsScreen}
          options={{
            title: '💰 Spend Coins',
            headerTitleAlign: 'center',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
