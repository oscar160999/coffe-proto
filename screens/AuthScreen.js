import React, { useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AppContext } from '../context/AppContext';
import { styles } from '../styles/globalStyles';

export default function AuthScreen() {
  const ctx = useContext(AppContext);

  const handleLogin = async () => {
    if (!ctx.authEmail.trim() || !ctx.authPassword.trim()) { Alert.alert('Campos requeridos', 'Ingresa tu email y contraseña'); return; }
    const result = await ctx.iniciarSesion();
    if (result?.error) Alert.alert('Error al iniciar sesión', result.error);
  };

  const handleRegister = async () => {
    const result = await ctx.registrarse();
    if (result?.error) Alert.alert('Error al registrarse', result.error);
    else Alert.alert('¡Cuenta creada!', 'Tu cuenta ha sido creada exitosamente. Ahora puedes iniciar sesión.');
  };

  if (ctx.cargandoSesion) {
    return (
      <View style={styles.authContainer}>
        <Image source={{ uri: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&h=1200&fit=crop' }} style={styles.authBgImage} />
        <View style={styles.authOverlay} />
        <View style={styles.authLoadingContent}>
          <MaterialCommunityIcons name="coffee" size={60} color="#C4956A" />
          <Text style={styles.authLoadingText}>COFFEE PARADISE</Text>
          <ActivityIndicator size="large" color="#C4956A" style={{ marginTop: 20 }} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.authContainer}>
      <Image source={{ uri: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=800&h=1200&fit=crop' }} style={styles.authBgImage} />
      <View style={styles.authOverlay} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.authKeyboardView}>
        <ScrollView contentContainerStyle={styles.authScrollContent} keyboardShouldPersistTaps="always" showsVerticalScrollIndicator={false}>
          <View style={styles.authLogoSection}>
            <MaterialCommunityIcons name="coffee" size={50} color="#C4956A" />
            <Text style={styles.authBrandTitle}>COFFEE PARADISE</Text>
            <Text style={styles.authBrandSubtitle}>PIDE AL PASO</Text>
          </View>

          {ctx.pantallaAuth === 'login' ? (
            <View style={styles.authCard}>
              <Text style={styles.authCardTitle}>Iniciar Sesión</Text>
              <Text style={styles.authCardSubtitle}>Bienvenido de vuelta</Text>

              <View style={styles.authInputGroup}>
                <Ionicons name="mail-outline" size={20} color="#B8A898" style={styles.authInputIcon} />
                <TextInput style={styles.authInput} placeholder="Correo electrónico" placeholderTextColor="#B8A898" value={ctx.authEmail} onChangeText={ctx.setAuthEmail} keyboardType="email-address" autoCapitalize="none" />
              </View>

              <View style={styles.authInputGroup}>
                <Ionicons name="lock-closed-outline" size={20} color="#B8A898" style={styles.authInputIcon} />
                <TextInput style={[styles.authInput, { flex: 1 }]} placeholder="Contraseña" placeholderTextColor="#B8A898" value={ctx.authPassword} onChangeText={ctx.setAuthPassword} secureTextEntry={!ctx.mostrarPassword} />
                <TouchableOpacity onPress={() => ctx.setMostrarPassword(!ctx.mostrarPassword)} style={styles.authEyeBtn}>
                  <Ionicons name={ctx.mostrarPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#B8A898" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.authForgotBtn} onPress={async () => {
                const result = await ctx.recuperarPassword();
                if (result?.error) Alert.alert('Error', result.error);
                else Alert.alert('Email enviado', result.message);
              }}>
                <Text style={styles.authForgotText}>¿Olvidaste tu contraseña?</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.authPrimaryBtn, ctx.cargandoAuth && styles.authPrimaryBtnDisabled]} onPress={handleLogin} disabled={ctx.cargandoAuth}>
                {ctx.cargandoAuth ? <ActivityIndicator color="#FFF" /> : <Text style={styles.authPrimaryBtnText}>Iniciar Sesión</Text>}
              </TouchableOpacity>

              <View style={styles.authDivider}><View style={styles.authDividerLine} /><Text style={styles.authDividerText}>o</Text><View style={styles.authDividerLine} /></View>

              <TouchableOpacity style={styles.authSwitchBtn} onPress={() => { ctx.setPantallaAuth('registro'); ctx.setAuthEmail(''); ctx.setAuthPassword(''); }}>
                <Text style={styles.authSwitchText}>¿No tienes cuenta? <Text style={styles.authSwitchHighlight}>Regístrate aquí</Text></Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.authCard}>
              <Text style={styles.authCardTitle}>Crear Cuenta</Text>
              <Text style={styles.authCardSubtitle}>Únete a Coffee Paradise</Text>

              <View style={styles.authInputGroup}>
                <Ionicons name="person-outline" size={20} color="#B8A898" style={styles.authInputIcon} />
                <TextInput style={styles.authInput} placeholder="Tu nombre" placeholderTextColor="#B8A898" value={ctx.authNombre} onChangeText={ctx.setAuthNombre} autoCapitalize="words" />
              </View>

              <View style={styles.authInputGroup}>
                <Ionicons name="mail-outline" size={20} color="#B8A898" style={styles.authInputIcon} />
                <TextInput style={styles.authInput} placeholder="Correo electrónico" placeholderTextColor="#B8A898" value={ctx.authEmail} onChangeText={ctx.setAuthEmail} keyboardType="email-address" autoCapitalize="none" />
              </View>

              <View style={styles.authInputGroup}>
                <Ionicons name="lock-closed-outline" size={20} color="#B8A898" style={styles.authInputIcon} />
                <TextInput style={[styles.authInput, { flex: 1 }]} placeholder="Contraseña (mín. 6 caracteres)" placeholderTextColor="#B8A898" value={ctx.authPassword} onChangeText={ctx.setAuthPassword} secureTextEntry={!ctx.mostrarPassword} />
                <TouchableOpacity onPress={() => ctx.setMostrarPassword(!ctx.mostrarPassword)} style={styles.authEyeBtn}>
                  <Ionicons name={ctx.mostrarPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#B8A898" />
                </TouchableOpacity>
              </View>

              <View style={styles.authInputGroup}>
                <Ionicons name="lock-closed-outline" size={20} color="#B8A898" style={styles.authInputIcon} />
                <TextInput style={styles.authInput} placeholder="Confirmar contraseña" placeholderTextColor="#B8A898" value={ctx.authConfirmPassword} onChangeText={ctx.setAuthConfirmPassword} secureTextEntry={!ctx.mostrarPassword} />
              </View>

              <TouchableOpacity style={[styles.authPrimaryBtn, ctx.cargandoAuth && styles.authPrimaryBtnDisabled]} onPress={handleRegister} disabled={ctx.cargandoAuth}>
                {ctx.cargandoAuth ? <ActivityIndicator color="#FFF" /> : <Text style={styles.authPrimaryBtnText}>Crear Cuenta</Text>}
              </TouchableOpacity>

              <View style={styles.authDivider}><View style={styles.authDividerLine} /><Text style={styles.authDividerText}>o</Text><View style={styles.authDividerLine} /></View>

              <TouchableOpacity style={styles.authSwitchBtn} onPress={() => { ctx.setPantallaAuth('login'); ctx.setAuthEmail(''); ctx.setAuthPassword(''); ctx.setAuthConfirmPassword(''); ctx.setAuthNombre(''); }}>
                <Text style={styles.authSwitchText}>¿Ya tienes cuenta? <Text style={styles.authSwitchHighlight}>Inicia sesión</Text></Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
