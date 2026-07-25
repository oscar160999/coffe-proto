import React, { useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, Modal, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppContext } from '../context/AppContext';
import { styles } from '../styles/globalStyles';

export default function ProfileScreen() {
  const ctx = useContext(AppContext);

  return (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.mainScroll} keyboardShouldPersistTaps="always">
      <View style={styles.tabContent}>
        <View style={styles.profileHeaderTop}>
          <Text style={styles.profileHeaderTitle}>Mi Perfil</Text>
        </View>

        <View style={styles.profileHeader}>
          <TouchableOpacity style={styles.profileImageContainer} onPress={ctx.seleccionarImagen}>
            {ctx.imagenPerfil ? (
              <Image source={{ uri: ctx.imagenPerfil }} style={styles.profileImage} />
            ) : (
              <View style={styles.profileImagePlaceholder}>
                <Ionicons name="person" size={40} color="#FFF" />
              </View>
            )}
            <View style={styles.editImageBadge}>
              <Ionicons name="camera" size={14} color="#FFF" />
            </View>
          </TouchableOpacity>
          {ctx.perfilGuardado && !ctx.editandoPerfil && (
            <Text style={styles.profileSubtitle}>{ctx.nombre} {ctx.apellido}</Text>
          )}
        </View>

        {ctx.perfilGuardado && !ctx.editandoPerfil ? (
          <View style={styles.profileForm}>
            <Text style={styles.formSectionTitle}>Datos Personales</Text>
            <View style={styles.profileDataRow}>
              <Text style={styles.profileDataLabel}>Nombre:</Text>
              <Text style={styles.profileDataValue}>{ctx.nombre}</Text>
            </View>
            <View style={styles.profileDataRow}>
              <Text style={styles.profileDataLabel}>Apellido:</Text>
              <Text style={styles.profileDataValue}>{ctx.apellido}</Text>
            </View>
            <View style={styles.profileDataRow}>
              <Text style={styles.profileDataLabel}>Teléfono:</Text>
              <Text style={styles.profileDataValue}>{ctx.telefono || 'No registrado'}</Text>
            </View>
            <TouchableOpacity style={styles.editProfileBtn} onPress={() => ctx.setEditandoPerfil(true)}>
              <Ionicons name="create-outline" size={20} color="#FFF" />
              <Text style={styles.editProfileBtnText}>Editar Perfil</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.profileForm}>
            <Text style={styles.formSectionTitle}>Datos Personales</Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Nombre *</Text>
              <TextInput style={styles.input} placeholder="Tu nombre" value={ctx.nombre} onChangeText={ctx.setNombre} placeholderTextColor="#B8A898" />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Apellido *</Text>
              <TextInput style={styles.input} placeholder="Tu apellido" value={ctx.apellido} onChangeText={ctx.setApellido} placeholderTextColor="#B8A898" />
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Teléfono</Text>
              <TextInput style={styles.input} placeholder="664-123-4567" value={ctx.telefono} onChangeText={ctx.setTelefono} keyboardType="phone-pad" placeholderTextColor="#B8A898" />
            </View>
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.cancelEditBtn} onPress={() => { ctx.setEditandoPerfil(false); ctx.cargarPerfil(); }}>
                <Text style={styles.cancelEditBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveProfileBtn} onPress={async () => {
                const result = await ctx.guardarPerfil();
                if (result?.success) { ctx.setEditandoPerfil(false); Alert.alert('¡Guardado!', 'Tu perfil ha sido actualizado'); }
                else if (result?.error) Alert.alert('Error', result.error);
              }}>
                <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                <Text style={styles.saveProfileBtnText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={styles.sucursalesSection}>
          <Text style={styles.sectionTitle}>Nuestra Sucursal</Text>
          <Text style={styles.sucursalesSubtitle}>Encuéntranos aquí</Text>
          <View style={styles.sucursalCard}>
            <Image source={{ uri: 'https://images.unsplash.com/photo-1761971976200-24b6b2abc903?w=400&h=200&fit=crop' }} style={styles.sucursalImg} />
            <View style={styles.sucursalInfo}>
              <Text style={styles.sucursalName}>Coffee Paradise</Text>
              <View style={styles.sucursalAddressRow}>
                <Ionicons name="location-outline" size={14} color="#C4956A" />
                <Text style={styles.sucursalAddress}>Blvd. Insurgentes 18190, Río Tijuana 3a. Etapa, Río Tijuana 3ra Etapa, 22226 Tijuana, B.C.</Text>
              </View>
              <View style={styles.sucursalHoursRow}>
                <Ionicons name="time-outline" size={14} color="#C4956A" />
                <Text style={styles.sucursalHours}>Lun-Dom: 8:00 AM - 10:00 PM</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.legalSection}>
          <Text style={styles.sectionTitle}>Documentos Legales</Text>
          <TouchableOpacity style={styles.legalBtn} onPress={() => { ctx.setTipoDocumentoLegal('terminos'); ctx.setModalLegalVisible(true); }}>
            <Ionicons name="document-text-outline" size={20} color="#C4956A" />
            <Text style={styles.legalBtnText}>Términos y Condiciones</Text>
            <Ionicons name="chevron-forward" size={18} color="#B8A898" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.legalBtn} onPress={() => { ctx.setTipoDocumentoLegal('privacidad'); ctx.setModalLegalVisible(true); }}>
            <Ionicons name="shield-checkmark-outline" size={20} color="#C4956A" />
            <Text style={styles.legalBtnText}>Aviso de Privacidad</Text>
            <Ionicons name="chevron-forward" size={18} color="#B8A898" />
          </TouchableOpacity>
          <View style={styles.legalStatusRow}>
            <Ionicons name={ctx.legalAceptado ? "checkmark-circle" : "alert-circle-outline"} size={16} color={ctx.legalAceptado ? "#27AE60" : "#B8A898"} />
            <Text style={[styles.legalStatusText, ctx.legalAceptado && styles.legalStatusTextAccepted]}>
              {ctx.legalAceptado ? 'Términos aceptados' : 'Acepta los términos para continuar'}
            </Text>
          </View>
        </View>

        <View style={styles.logoutSection}>
          <TouchableOpacity style={styles.logoutBtn} onPress={() => {
            Alert.alert('Cerrar sesión', '¿Estás seguro que deseas cerrar sesión?', [
              { text: 'Cancelar', style: 'cancel' },
              { text: 'Cerrar sesión', style: 'destructive', onPress: ctx.cerrarSesion },
            ]);
          }}>
            <Ionicons name="log-out-outline" size={20} color="#E74C3C" />
            <Text style={styles.logoutBtnText}>Cerrar Sesión</Text>
          </TouchableOpacity>
          {ctx.sesion?.user?.email && (
            <Text style={styles.authEmailText}>{ctx.sesion.user.email}</Text>
          )}
        </View>
      </View>
    </ScrollView>
  );
}
