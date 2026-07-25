import React, { useContext, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppContext } from '../context/AppContext';
import { horasSalaInicio, serviciosExtra, PRECIO_SALA_POR_HORA, MESES, DIAS_SEMANA } from '../data/menuData';
import { styles } from '../styles/globalStyles';

const obtenerDiasDelMes = (year, month) => new Date(year, month + 1, 0).getDate();
const obtenerPrimerDiaDelMes = (year, month) => new Date(year, month, 1).getDay();
const parseHoraAMPM = (horaStr) => {
  const [hora, min, ampm] = horaStr.replace(/[:\s]/g, ' ').split(' ');
  let h = parseInt(hora);
  if (ampm === 'PM' && h !== 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  return h * 60 + parseInt(min);
};

const hoy = new Date();

export default function SalaScreen() {
  const ctx = useContext(AppContext);
  const [mesCalendario, setMesCalendario] = React.useState(hoy.getMonth());
  const [anoCalendario, setAnoCalendario] = React.useState(hoy.getFullYear());
  const [fechaSala, setFechaSala] = React.useState(hoy.toISOString().split('T')[0]);

  const horasOcupadas = useMemo(() => {
    const ocupadas = [];
    ctx.reservacionesSala.forEach((res) => {
      if (res.sala !== ctx.salaSeleccionada || res.fecha !== fechaSala) return;
      const resInicio = parseHoraAMPM(res.horaInicio);
      const resFin = resInicio + res.duracion * 60;
      horasSalaInicio.forEach((horaStr) => {
        const hInicio = parseHoraAMPM(horaStr);
        const hFin = hInicio + ctx.duracionSala * 60;
        if (hInicio < resFin && hFin > resInicio && !ocupadas.includes(horaStr)) ocupadas.push(horaStr);
      });
    });
    return ocupadas;
  }, [ctx.salaSeleccionada, fechaSala, ctx.duracionSala, ctx.reservacionesSala]);

  React.useEffect(() => {
    if (ctx.horaInicioSala !== 'Seleccionar hora' && horasOcupadas.includes(ctx.horaInicioSala)) ctx.setHoraInicioSala('Seleccionar hora');
  }, [horasOcupadas]);

  const totalSala = ctx.duracionSala * PRECIO_SALA_POR_HORA;
  const totalExtras = ctx.extrasSeleccionados.reduce((sum, id) => { const s = serviciosExtra.find(sv => sv.id === id); return sum + (s ? s.precio : 0); }, 0);
  const totalReserva = totalSala + totalExtras;

  const diasCalendario = useMemo(() => {
    const dias = [];
    const primerDia = obtenerPrimerDiaDelMes(anoCalendario, mesCalendario);
    const totalDias = obtenerDiasDelMes(anoCalendario, mesCalendario);
    for (let i = 0; i < primerDia; i++) dias.push({ key: `empty-${i}`, dia: null });
    for (let d = 1; d <= totalDias; d++) {
      const fechaISO = `${anoCalendario}-${String(mesCalendario + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      dias.push({ key: fechaISO, dia: d, fechaISO });
    }
    return dias;
  }, [anoCalendario, mesCalendario]);

  const renderReservacion = ({ item: res }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderStatusBadge}>
          <Ionicons name="time-outline" size={14} color="#FFF" />
          <Text style={styles.orderStatusText}>{res.estado}</Text>
        </View>
        <Text style={styles.orderDate}>{res.fecha}</Text>
      </View>
      <View style={styles.orderTimeContainer}>
        <Ionicons name="calendar-outline" size={16} color="#3D2314" />
        <Text style={styles.orderTime}>{res.sala || 'Sala Privada 1'}</Text>
      </View>
      <View style={styles.orderTimeContainer}>
        <Ionicons name="calendar-outline" size={16} color="#3D2314" />
        <Text style={styles.orderTime}>{res.fechaReserva} — {res.horaInicio} ({res.duracion} hora(s))</Text>
      </View>
      {res.extras && res.extras.length > 0 && (
        <View style={styles.orderExtrasContainer}>
          <Text style={styles.orderExtrasTitle}>Servicios adicionales:</Text>
          {res.extras.map((ext, i) => (
            <View key={i} style={styles.orderExtraRow}>
              <Ionicons name="add-circle-outline" size={14} color="#C4956A" />
              <Text style={styles.orderExtraText}>{ext.nombre} — +${ext.precio}.00</Text>
            </View>
          ))}
        </View>
      )}
      <View style={styles.orderDivider} />
      <View style={styles.orderTotalRow}>
        <Text style={styles.orderTotalLabel}>Total:</Text>
        <Text style={styles.orderTotalValue}>${res.total}.00</Text>
      </View>
      <View style={styles.orderFooter}>
        <Text style={styles.orderTimeCreated}>Creada: {res.fechaCreacion} {res.horaCreacion}</Text>
        <TouchableOpacity style={styles.cancelOrderBtn} onPress={() => {
          const filtradas = ctx.reservacionesSala.filter(r => r.id !== res.id);
          ctx.setReservacionesSala(filtradas);
          ctx.guardarReservacionesSala(filtradas);
        }}>
          <Ionicons name="close-circle" size={16} color="#E74C3C" />
          <Text style={styles.cancelOrderText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.mainScroll} keyboardShouldPersistTaps="always">
      <View style={styles.tabContent}>
        <View style={styles.welcomeBanner}>
          <Text style={styles.welcomeTitle}>Sala Privada Coffee Paradise</Text>
          <Text style={styles.welcomeSubtitle}>Espacio privado ideal para estudiar, trabajar o reuniones. WiFi, enchufes y café incluido.</Text>
        </View>

        <Image source={{ uri: 'https://images.unsplash.com/photo-1761971976200-24b6b2abc903?w=500&h=250&fit=crop' }} style={styles.salaImg} />

        <View style={styles.salaInfoCard}>
          <View style={styles.salaInfoRow}><Ionicons name="people-outline" size={18} color="#C4956A" /><Text style={styles.salaInfoText}>Capacidad ilimitada</Text></View>
          <View style={styles.salaInfoRow}><Ionicons name="time-outline" size={18} color="#C4956A" /><Text style={styles.salaInfoText}>Mínimo 1 hora</Text></View>
          <View style={styles.salaInfoRow}><Ionicons name="wifi-outline" size={18} color="#C4956A" /><Text style={styles.salaInfoText}>WiFi y enchufes incluidos</Text></View>
          <View style={styles.salaPriceTag}><Text style={styles.salaPriceText}>${PRECIO_SALA_POR_HORA}.00 MXN / hora</Text></View>
        </View>

        <View style={styles.salaSelectorContainer}>
          <Text style={styles.salaLabel}>Selecciona una sala:</Text>
          <View style={styles.salaSelectorRow}>
            {['Sala Privada 1', 'Sala Privada 2'].map((sala) => (
              <TouchableOpacity key={sala} style={[styles.salaSelectorBtn, ctx.salaSeleccionada === sala && styles.salaSelectorBtnSelected]} onPress={() => ctx.setSalaSeleccionada(sala)}>
                <Ionicons name={ctx.salaSeleccionada === sala ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={ctx.salaSeleccionada === sala ? '#FFF' : '#8B7355'} />
                <Text style={[styles.salaSelectorBtnText, ctx.salaSeleccionada === sala && styles.salaSelectorBtnTextSelected]}>{sala}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.salaReservaCard}>
          <Text style={styles.salaReservaTitle}>Reservar {ctx.salaSeleccionada}</Text>

          <View style={styles.calendarioContainer}>
            <View style={styles.calendarioHeader}>
              <TouchableOpacity onPress={() => { if (mesCalendario === 0) { setMesCalendario(11); setAnoCalendario(anoCalendario - 1); } else setMesCalendario(mesCalendario - 1); }}>
                <Ionicons name="chevron-back" size={22} color="#3D2314" />
              </TouchableOpacity>
              <Text style={styles.calendarioTitle}>{MESES[mesCalendario]} {anoCalendario}</Text>
              <TouchableOpacity onPress={() => { if (mesCalendario === 11) { setMesCalendario(0); setAnoCalendario(anoCalendario + 1); } else setMesCalendario(mesCalendario + 1); }}>
                <Ionicons name="chevron-forward" size={22} color="#3D2314" />
              </TouchableOpacity>
            </View>
            <View style={styles.calendarioDiasHeader}>
              {DIAS_SEMANA.map((d) => <Text key={d} style={styles.calendarioDiaHeader}>{d}</Text>)}
            </View>
            <View style={styles.calendarioGrid}>
              {diasCalendario.map((item) => {
                if (!item.dia) return <View key={item.key} style={styles.calendarioDiaVacio} />;
                const esHoy = item.fechaISO === hoy.toISOString().split('T')[0];
                const esSeleccionado = item.fechaISO === fechaSala;
                return (
                  <TouchableOpacity key={item.key} style={[styles.calendarioDia, esHoy && styles.calendarioDiaHoy, esSeleccionado && styles.calendarioDiaSeleccionado]} onPress={() => setFechaSala(item.fechaISO)}>
                    <Text style={[styles.calendarioDiaTexto, esHoy && styles.calendarioDiaHoyTexto, esSeleccionado && styles.calendarioDiaSeleccionadoTexto]}>{item.dia}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <Text style={styles.salaLabel}>Hora de inicio:</Text>
          {horasOcupadas.length > 0 && (
            <View style={styles.horasOcupadasBanner}>
              <Ionicons name="alert-circle-outline" size={16} color="#E74C3C" />
              <Text style={styles.horasOcupadasText}>Horarios ocupados: {horasOcupadas.join(', ')}</Text>
            </View>
          )}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.salaHoursRow}>
            {horasSalaInicio.map((hora) => {
              const ocupada = horasOcupadas.includes(hora);
              return (
                <TouchableOpacity key={hora} style={[styles.salaHourBtn, ctx.horaInicioSala === hora && styles.salaHourBtnSelected, ocupada && styles.salaHourBtnOcupada]} onPress={() => !ocupada && ctx.setHoraInicioSala(hora)} disabled={ocupada}>
                  <Text style={[styles.salaHourBtnText, ctx.horaInicioSala === hora && styles.salaHourBtnTextSelected, ocupada && styles.salaHourBtnTextOcupada]}>{hora}</Text>
                  {ocupada && <Ionicons name="close-circle" size={12} color="#E74C3C" style={{ marginTop: 2 }} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={styles.salaLabel}>Cantidad de horas:</Text>
          <View style={styles.salaDurationRow}>
            {[1, 2, 3, 4].map((h) => (
              <TouchableOpacity key={h} style={[styles.salaDurationBtn, ctx.duracionSala === h && styles.salaDurationBtnSelected]} onPress={() => ctx.setDuracionSala(h)}>
                <Text style={[styles.salaDurationBtnText, ctx.duracionSala === h && styles.salaDurationBtnTextSelected]}>{h}h</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.salaLabel}>Servicios adicionales:</Text>
          <FlatList
            data={serviciosExtra}
            scrollEnabled={false}
            keyExtractor={s => s.id}
            renderItem={({ item: servicio }) => {
              const seleccionado = ctx.extrasSeleccionados.includes(servicio.id);
              return (
                <TouchableOpacity style={[styles.extraCard, seleccionado && styles.extraCardSelected]} onPress={() => ctx.toggleExtra(servicio.id)}>
                  <View style={styles.extraIconContainer}>
                    <Ionicons name={seleccionado ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={seleccionado ? '#FFF' : '#C4956A'} />
                  </View>
                  <View style={styles.extraInfo}>
                    <Text style={[styles.extraName, seleccionado && styles.extraNameSelected]}>{servicio.nombre}</Text>
                    <Text style={[styles.extraDesc, seleccionado && styles.extraDescSelected]}>{servicio.descripcion}</Text>
                  </View>
                  <Text style={[styles.extraPrice, seleccionado && styles.extraPriceSelected]}>+${servicio.precio}.00</Text>
                </TouchableOpacity>
              );
            }}
          />

          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{ctx.duracionSala} hora(s) × ${PRECIO_SALA_POR_HORA}.00</Text>
            <Text style={styles.summaryValue}>${totalSala}.00</Text>
          </View>
          {ctx.extrasSeleccionados.length > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Servicios adicionales</Text>
              <Text style={styles.summaryValue}>${totalExtras}.00</Text>
            </View>
          )}
          <View style={styles.divider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total a pagar:</Text>
            <Text style={styles.totalValue}>${totalReserva}.00</Text>
          </View>

          <TouchableOpacity style={styles.btnReservarSala} onPress={() => {
            if (ctx.horaInicioSala === 'Seleccionar hora') return;
            const [anio, mes, dia] = fechaSala.split('-').map(Number);
            const fechaObj = new Date(anio, mes - 1, dia);
            const nuevaReservacion = {
              id: Date.now().toString(), sala: ctx.salaSeleccionada, fecha: fechaSala,
              fechaReserva: fechaObj.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
              fechaCorta: fechaObj.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }),
              horaInicio: ctx.horaInicioSala, duracion: ctx.duracionSala,
              extras: ctx.extrasSeleccionados.map(id => serviciosExtra.find(s => s.id === id)).filter(Boolean),
              total: totalReserva,
              fechaCreacion: new Date().toLocaleDateString('es-MX'),
              horaCreacion: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
              estado: 'Reservada',
            };
            const nuevas = [nuevaReservacion, ...ctx.reservacionesSala];
            ctx.setReservacionesSala(nuevas);
            ctx.guardarReservacionesSala(nuevas);
            ctx.setHoraInicioSala('Seleccionar hora');
            ctx.setDuracionSala(1);
            ctx.setExtrasSeleccionados([]);
          }}>
            <Ionicons name="checkmark-circle" size={20} color="#FFF" />
            <Text style={styles.btnReservarSalaText}>Reservar Sala</Text>
          </TouchableOpacity>
        </View>

        {ctx.reservacionesSala.length > 0 && (
          <View style={styles.salaReservacionesSection}>
            <Text style={styles.sectionTitle}>Tus Reservaciones</Text>
            <FlatList data={ctx.reservacionesSala} renderItem={renderReservacion} keyExtractor={r => r.id} scrollEnabled={false} />
          </View>
        )}
      </View>
    </ScrollView>
  );
}
