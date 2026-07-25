import React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from '../screens/HomeScreen';
import MenuScreen from '../screens/MenuScreen';
import OrdersScreen from '../screens/OrdersScreen';
import SalaScreen from '../screens/SalaScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { colors } from '../styles/globalStyles';

const Tab = createBottomTabNavigator();

const screenOptions = {
  headerShown: false,
  tabBarActiveTintColor: colors.primary,
  tabBarInactiveTintColor: colors.textMuted,
  tabBarStyle: {
    backgroundColor: '#FFF',
    borderTopColor: colors.border,
    paddingBottom: 8,
    paddingTop: 8,
    height: 64,
  },
  tabBarLabelStyle: {
    fontSize: 10,
    fontWeight: '600',
  },
};

const icons = {
  Inicio: 'home',
  Menu: 'list',
  Pedidos: 'receipt',
  Salas: 'business',
  Perfil: 'person',
};

export default function AppNavigator({ ordenesCount, salasCount, carritoCount }) {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={({ route }) => ({
        ...screenOptions,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = icons[route.name] || 'ellipse';
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}>
        <Tab.Screen name="Inicio" component={HomeScreen} />
        <Tab.Screen name="Menu" component={MenuScreen} options={{
          tabBarLabel: 'Menú',
          tabBarBadge: carritoCount > 0 ? carritoCount : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.danger, fontSize: 10 },
        }} />
        <Tab.Screen name="Pedidos" component={OrdersScreen} options={{
          tabBarBadge: ordenesCount > 0 ? ordenesCount : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.danger, fontSize: 10 },
        }} />
        <Tab.Screen name="Salas" component={SalaScreen} options={{
          tabBarBadge: salasCount > 0 ? salasCount : undefined,
          tabBarBadgeStyle: { backgroundColor: colors.danger, fontSize: 10 },
        }} />
        <Tab.Screen name="Perfil" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
