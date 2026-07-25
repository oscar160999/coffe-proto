import React, { useContext } from 'react';
import { View, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { AppProvider, AppContext } from './context/AppContext';
import AppNavigator from './navigation/AppNavigator';
import AuthScreen from './screens/AuthScreen';
import { styles, colors, CONTAINER_WIDTH, IS_WEB_PLATFORM } from './styles/globalStyles';

function AppContent() {
  const ctx = useContext(AppContext);

  if (ctx.cargandoSesion || !ctx.sesion) {
    return <AuthScreen />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.brandHeader}>
        <View style={styles.brandHeaderCenter}>
          <View style={styles.brandHeaderContent}>
            <MaterialCommunityIcons name="coffee" size={24} color="#C4956A" />
            <Text style={styles.brandTitle}>COFFEE PARADISE</Text>
          </View>
          <Text style={styles.brandSubtitle}>PIDE AL PASO</Text>
        </View>
      </View>
      <AppNavigator
        ordenesCount={ctx.ordenesReservadas.length}
        salasCount={ctx.reservacionesSala.length}
        carritoCount={ctx.totalItems}
      />
    </View>
  );
}

export default function App() {
  return (
    <View style={styles.webWrapper}>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </View>
  );
}
