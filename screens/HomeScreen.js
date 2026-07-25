import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { styles } from '../styles/globalStyles';

export default function HomeScreen({ navigation }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.mainScroll} keyboardShouldPersistTaps="always">
      <View style={styles.tabContent}>
        <View style={styles.welcomeBanner}>
          <Text style={styles.welcomeTitle}>¡Bienvenido a Coffee Paradise!</Text>
          <Text style={styles.welcomeSubtitle}>Tu refugio de calidad adaptado a tu ritmo de vida acelerado.</Text>
        </View>
        <Text style={styles.sectionTitle}>Nuestra Filosofía</Text>
        <Text style={styles.paragraph}>Diseñamos un espacio funcional y estéticamente limpio que fomente la productividad y el bienestar de estudiantes y trabajadores.</Text>
        <TouchableOpacity style={styles.actionShortcut} onPress={() => navigation.navigate('Menu')}>
          <Text style={styles.actionShortcutText}>Ver especialidades y apartar ahora</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFF" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
