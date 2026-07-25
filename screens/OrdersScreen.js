import React, { useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppContext } from '../context/AppContext';
import { styles } from '../styles/globalStyles';

export default function OrdersScreen() {
  const ctx = useContext(AppContext);

  const renderOrder = ({ item: orden }) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View style={styles.orderStatusBadge}>
          <Ionicons name="time-outline" size={14} color="#FFF" />
          <Text style={styles.orderStatusText}>{orden.estado}</Text>
        </View>
        <Text style={styles.orderDate}>{orden.fecha}</Text>
      </View>

      <View style={styles.orderTimeContainer}>
        <Ionicons name="calendar-outline" size={16} color="#3D2314" />
        <Text style={styles.orderTime}>Recoger a las: {orden.horaRecogida}</Text>
      </View>

      <View style={styles.orderItems}>
        {orden.items.map((item, index) => (
          <View key={index} style={styles.orderItemRow}>
            <Text style={styles.orderItemQty}>{item.cantidad}x</Text>
            <Text style={styles.orderItemName}>{item.nombre}</Text>
            <Text style={styles.orderItemPrice}>${item.precio * item.cantidad}.00</Text>
          </View>
        ))}
      </View>

      <View style={styles.orderDivider} />
      <View style={styles.orderTotalRow}>
        <Text style={styles.orderTotalLabel}>Total:</Text>
        <Text style={styles.orderTotalValue}>${orden.total}.00</Text>
      </View>

      <View style={styles.orderFooter}>
        <Text style={styles.orderTimeCreated}>Creada: {orden.horaCreacion}</Text>
        <TouchableOpacity style={styles.cancelOrderBtn} onPress={() => {
          const filtradas = ctx.ordenesReservadas.filter(o => o.id !== orden.id);
          ctx.setOrdenesReservadas(filtradas);
          ctx.guardarOrdenes(filtradas);
        }}>
          <Ionicons name="close-circle" size={16} color="#E74C3C" />
          <Text style={styles.cancelOrderText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.mainScroll, { flex: 1 }]}>
      <Text style={styles.sectionTitle}>Tus Apartados Activos</Text>
      {ctx.ordenesReservadas.length === 0 ? (
        <View style={styles.emptyStateContainer}>
          <Ionicons name="receipt-outline" size={48} color="#E8DDD4" />
          <Text style={styles.emptyStateText}>No tienes apartados activos</Text>
          <Text style={styles.emptyStateSubtext}>Dirígete al menú para apartar tu bebida favorita</Text>
        </View>
      ) : (
        <FlatList
          data={ctx.ordenesReservadas}
          renderItem={renderOrder}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
