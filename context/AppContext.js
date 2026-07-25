import React, { createContext, useState, useEffect, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../config/supabase';
import { STORAGE_KEY, PROFILE_KEY, STORAGE_KEY_SALA, STORAGE_KEY_LEGAL, AUTH_USERS_KEY, AUTH_SESSION_KEY } from '../data/storageKeys';

export const AppContext = createContext();

export function AppProvider({ children }) {
  const [carrito, setCarrito] = useState([]);
  const [horaRecogida, setHoraRecogida] = useState('Seleccionar hora');
  const [ordenesReservadas, setOrdenesReservadas] = useState([]);

  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [telefono, setTelefono] = useState('');
  const [perfilGuardado, setPerfilGuardado] = useState(false);
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [imagenPerfil, setImagenPerfil] = useState(null);

  const [legalAceptado, setLegalAceptado] = useState(false);
  const [modalLegalVisible, setModalLegalVisible] = useState(false);
  const [tipoDocumentoLegal, setTipoDocumentoLegal] = useState('terminos');
  const [aceptacionPendiente, setAceptacionPendiente] = useState(false);
  const [checkboxAcepto, setCheckboxAcepto] = useState(false);

  const [horaInicioSala, setHoraInicioSala] = useState('Seleccionar hora');
  const [duracionSala, setDuracionSala] = useState(1);
  const [salaSeleccionada, setSalaSeleccionada] = useState('Sala Privada 1');
  const [extrasSeleccionados, setExtrasSeleccionados] = useState([]);
  const [reservacionesSala, setReservacionesSala] = useState([]);

  const [sesion, setSesion] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [pantallaAuth, setPantallaAuth] = useState('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [authNombre, setAuthNombre] = useState('');
  const [cargandoAuth, setCargandoAuth] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const SUPABASE_CONFIGURADO = (() => {
    try {
      const url = supabase.supabaseUrl || '';
      return url.includes('.supabase.co') && !url.includes('TU-PROYECTO');
    } catch { return false; }
  })();

  useEffect(() => {
    cargarOrdenes();
    cargarPerfil();
    cargarReservacionesSala();
    cargarAceptacionLegal();
    verificarSesion();
  }, []);

  useEffect(() => {
    if (SUPABASE_CONFIGURADO) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSesion(session);
      });
      return () => subscription.unsubscribe();
    }
  }, []);

  const verificarSesion = async () => {
    try {
      if (SUPABASE_CONFIGURADO) {
        const { data: { session } } = await supabase.auth.getSession();
        setSesion(session);
      } else {
        let sessionStr = await AsyncStorage.getItem(AUTH_SESSION_KEY);
        if (!sessionStr && typeof localStorage !== 'undefined') {
          sessionStr = localStorage.getItem(AUTH_SESSION_KEY);
        }
        if (sessionStr) setSesion(JSON.parse(sessionStr));
      }
    } catch {}
    setCargandoSesion(false);
  };

  const iniciarSesion = async () => {
    if (!authEmail.trim() || !authPassword.trim()) return false;
    setCargandoAuth(true);
    if (SUPABASE_CONFIGURADO) {
      const { error } = await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
      setCargandoAuth(false);
      if (error) return { error: error.message === 'Invalid login credentials' ? 'Email o contraseña incorrectos' : error.message };
    } else {
      try {
        let usersStr = await AsyncStorage.getItem(AUTH_USERS_KEY);
        if (!usersStr && typeof localStorage !== 'undefined') usersStr = localStorage.getItem(AUTH_USERS_KEY);
        const users = usersStr ? JSON.parse(usersStr) : [];
        const user = users.find(u => u.email === authEmail.trim() && u.password === authPassword);
        setCargandoAuth(false);
        if (user) {
          const sessionData = { user: { id: user.id, email: user.email, user_metadata: { nombre: user.nombre } }, access_token: 'local' };
          await AsyncStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionData));
          if (typeof localStorage !== 'undefined') localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionData));
          setSesion(sessionData);
        } else {
          return { error: 'Email o contraseña incorrectos' };
        }
      } catch {
        setCargandoAuth(false);
        return { error: 'No se pudo iniciar sesión' };
      }
    }
    return { success: true };
  };

  const registrarse = async () => {
    if (!authNombre.trim() || !authEmail.trim() || !authPassword.trim()) return { error: 'Campos requeridos' };
    if (authPassword.length < 6) return { error: 'La contraseña debe tener al menos 6 caracteres' };
    if (authPassword !== authConfirmPassword) return { error: 'Las contraseñas deben ser iguales' };
    setCargandoAuth(true);
    if (SUPABASE_CONFIGURADO) {
      const { error } = await supabase.auth.signUp({ email: authEmail.trim(), password: authPassword, options: { data: { nombre: authNombre.trim() } } });
      setCargandoAuth(false);
      if (error) return { error: error.message };
    } else {
      try {
        let usersStr = await AsyncStorage.getItem(AUTH_USERS_KEY);
        if (!usersStr && typeof localStorage !== 'undefined') usersStr = localStorage.getItem(AUTH_USERS_KEY);
        const users = usersStr ? JSON.parse(usersStr) : [];
        if (users.find(u => u.email === authEmail.trim())) {
          setCargandoAuth(false);
          return { error: 'Ya existe una cuenta con este email' };
        }
        const newUser = { id: Date.now().toString(), email: authEmail.trim(), password: authPassword, nombre: authNombre.trim() };
        users.push(newUser);
        await AsyncStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
        if (typeof localStorage !== 'undefined') localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
        setCargandoAuth(false);
      } catch {
        setCargandoAuth(false);
        return { error: 'No se pudo crear la cuenta' };
      }
    }
    setPantallaAuth('login');
    setAuthEmail(''); setAuthPassword(''); setAuthConfirmPassword(''); setAuthNombre('');
    return { success: true };
  };

  const cerrarSesion = async () => {
    if (SUPABASE_CONFIGURADO) await supabase.auth.signOut();
    await AsyncStorage.removeItem(AUTH_SESSION_KEY);
    if (typeof localStorage !== 'undefined') localStorage.removeItem(AUTH_SESSION_KEY);
    setSesion(null);
    setPantallaAuth('login');
    setAuthEmail(''); setAuthPassword(''); setAuthConfirmPassword(''); setAuthNombre('');
  };

  const recuperarPassword = async () => {
    if (!authEmail.trim()) return { error: 'Ingresa tu email' };
    if (SUPABASE_CONFIGURADO) {
      const { error } = await supabase.auth.resetPasswordForEmail(authEmail.trim());
      if (error) return { error: error.message };
      return { success: true, message: 'Revisa tu bandeja de entrada' };
    }
    return { error: 'Recuperación no disponible en modo offline' };
  };

  const cargarOrdenes = async () => {
    try {
      const guardadas = await AsyncStorage.getItem(STORAGE_KEY);
      if (guardadas) setOrdenesReservadas(JSON.parse(guardadas));
    } catch {}
  };

  const cargarPerfil = async () => {
    try {
      let guardado = await AsyncStorage.getItem(PROFILE_KEY);
      if (guardado === null && typeof localStorage !== 'undefined') guardado = localStorage.getItem(PROFILE_KEY);
      if (guardado) {
        const datos = JSON.parse(guardado);
        setNombre(datos.nombre || ''); setApellido(datos.apellido || '');
        setTelefono(datos.telefono || ''); setImagenPerfil(datos.imagen || null);
        setPerfilGuardado(true);
      }
    } catch {}
  };

  const guardarPerfil = async () => {
    if (!nombre.trim() || !apellido.trim()) return { error: 'Ingresa tu nombre y apellido' };
    if (!legalAceptado) { setAceptacionPendiente(true); return { pending: true }; }
    try {
      const datos = JSON.stringify({ nombre: nombre.trim(), apellido: apellido.trim(), telefono: telefono.trim(), imagen: imagenPerfil });
      await AsyncStorage.setItem(PROFILE_KEY, datos);
      setPerfilGuardado(true);
      return { success: true };
    } catch {
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify({ nombre: nombre.trim(), apellido: apellido.trim(), telefono: telefono.trim(), imagen: imagenPerfil }));
        setPerfilGuardado(true);
        return { success: true };
      } catch { return { error: 'No se pudo guardar' }; }
    }
  };

  const seleccionarImagen = async () => {
    const ImagePicker = require('expo-image-picker');
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return false;
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5 });
    if (!result.canceled) setImagenPerfil(result.assets[0].uri);
    return true;
  };

  const guardarOrdenes = async (nuevas) => {
    try { await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nuevas)); } catch {}
  };

  const cargarReservacionesSala = async () => {
    try {
      const guardadas = await AsyncStorage.getItem(STORAGE_KEY_SALA);
      if (guardadas) setReservacionesSala(JSON.parse(guardadas));
    } catch {}
  };

  const guardarReservacionesSala = async (nuevas) => {
    try { await AsyncStorage.setItem(STORAGE_KEY_SALA, JSON.stringify(nuevas)); } catch {}
  };

  const cargarAceptacionLegal = async () => {
    try {
      const aceptado = await AsyncStorage.getItem(STORAGE_KEY_LEGAL);
      if (aceptado === 'true') setLegalAceptado(true);
    } catch {}
  };

  const aceptarTerminos = async () => {
    if (!checkboxAcepto) return { error: 'Debes aceptar los términos' };
    try { await AsyncStorage.setItem(STORAGE_KEY_LEGAL, 'true'); } catch {}
    setLegalAceptado(true); setAceptacionPendiente(false);
    return { success: true };
  };

  const agregarAlCarrito = (producto) => {
    const existe = carrito.find(item => item.id === producto.id);
    if (existe) setCarrito(carrito.map(item => item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item));
    else setCarrito([...carrito, { ...producto, cantidad: 1 }]);
  };

  const modificarCantidad = (id, accion) => {
    if (accion === 'mas') setCarrito(carrito.map(item => item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item));
    else {
      const item = carrito.find(i => i.id === id);
      if (item.cantidad === 1) setCarrito(carrito.filter(i => i.id !== id));
      else setCarrito(carrito.map(i => i.id === id ? { ...i, cantidad: i.cantidad - 1 } : i));
    }
  };

  const eliminarDelCarrito = (id) => setCarrito(carrito.filter(item => item.id !== id));

  const totalOrden = useMemo(() => carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0), [carrito]);
  const totalItems = useMemo(() => carrito.reduce((sum, item) => sum + item.cantidad, 0), [carrito]);

  const toggleExtra = (id) => setExtrasSeleccionados(prev => prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]);

  const value = {
    carrito, setCarrito, horaRecogida, setHoraRecogida, ordenesReservadas, setOrdenesReservadas,
    nombre, setNombre, apellido, setApellido, telefono, setTelefono,
    perfilGuardado, setPerfilGuardado, editandoPerfil, setEditandoPerfil,
    imagenPerfil, setImagenPerfil,
    legalAceptado, setLegalAceptado, modalLegalVisible, setModalLegalVisible,
    tipoDocumentoLegal, setTipoDocumentoLegal,
    aceptacionPendiente, setAceptacionPendiente, checkboxAcepto, setCheckboxAcepto,
    horaInicioSala, setHoraInicioSala, duracionSala, setDuracionSala,
    salaSeleccionada, setSalaSeleccionada, extrasSeleccionados, setExtrasSeleccionados,
    reservacionesSala, setReservacionesSala,
    sesion, setSesion, cargandoSesion, pantallaAuth, setPantallaAuth,
    authEmail, setAuthEmail, authPassword, setAuthPassword,
    authConfirmPassword, setAuthConfirmPassword, authNombre, setAuthNombre,
    cargandoAuth, mostrarPassword, setMostrarPassword,
    SUPABASE_CONFIGURADO,
    iniciarSesion, registrarse, cerrarSesion, recuperarPassword,
    cargarPerfil, guardarPerfil, seleccionarImagen,
    guardarOrdenes, guardarReservacionesSala,
    aceptarTerminos,
    agregarAlCarrito, modificarCantidad, eliminarDelCarrito,
    totalOrden, totalItems, toggleExtra,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
