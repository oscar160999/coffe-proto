import React, { useContext } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppContext } from '../context/AppContext';
import { menuCoffeeParadise, horasDisponibles } from '../data/menuData';
import { styles } from '../styles/globalStyles';

export default function MenuScreen({ navigation }) {
  const ctx = useContext(AppContext);

  const renderMenuItem = ({ item }) => (
    <View style={[styles.coffeeCard, item.insignia && styles.coffeeCardInsignia]}>
      <Image source={{ uri: item.img }} style={styles.coffeeImg} />
      <View style={styles.coffeeDetails}>
        <View style={styles.rowJustified}>
          <Text style={styles.coffeeName}>{item.nombre}</Text>
          {item.insignia && <Text style={styles.insigniaTag}>BEBIDA ESTRELLA</Text>}
        </View>
        <Text style={styles.coffeeDesc} numberOfLines={2}>{item.descripcion}</Text>
        <View style={styles.rowJustifiedAtBottom}>
          <Text style={styles.coffeePrice}>${item.precio}.00</Text>
          <TouchableOpacity style={styles.addBtn} onPress={() => ctx.agregarAlCarrito(item)}>
            <Text style={styles.addBtnText}>+ Agregar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderCartItem = ({ item }) => (
    <View style={styles.cartItemRow}>
      <View style={styles.cartItemInfo}>
        <Text style={styles.cartItemName} numberOfLines={1}>{item.nombre}</Text>
        <Text style={styles.cartItemPriceUnit}>${item.precio}.00 c/u</Text>
      </View>
      <View style={styles.cartItemActions}>
        <View style={styles.counterGroup}>
          <TouchableOpacity style={styles.counterBtn} onPress={() => ctx.modificarCantidad(item.id, 'menos')}>
            <Text style={styles.counterBtnText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.counterNumber}>{item.cantidad}</Text>
          <TouchableOpacity style={styles.counterBtn} onPress={() => ctx.modificarCantidad(item.id, 'mas')}>
            <Text style={styles.counterBtnText}>+</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.cartItemPrice}>${item.precio * item.cantidad}.00</Text>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => ctx.eliminarDelCarrito(item.id)}>
          <Ionicons name="trash-outline" size={16} color="#E74C3C" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScrollView showsVerticalScrollIndicator={false} style={styles.mainScroll} keyboardShouldPersistTaps="always">
      <View style={styles.tabContent}>
        <Text style={styles.sectionTitle}>Especialidades de Café</Text>
        <FlatList
          data={menuCoffeeParadise}
          renderItem={renderMenuItem}
          keyExtractor={item => item.id}
          scrollEnabled={false}
        />

        {ctx.carrito.length > 0 && (
          <View style={styles.cartSection}>
            <View style={styles.cartHeader}>
              <Text style={styles.cartTitle}>Tu Carrito</Text>
              <TouchableOpacity onPress={() => ctx.setCarrito([])}>
                <Text style={styles.clearCartText}>Vaciar</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={ctx.carrito}
              renderItem={renderCartItem}
              keyExtractor={item => item.id}
              scrollEnabled={false}
            />

            <View style={styles.schedulerSection}>
              <Text style={styles.schedulerTitle}>Elige tu hora para retirar en barra:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hoursRow}>
                {horasDisponibles.map((hora) => (
                  <TouchableOpacity
                    key={hora}
                    style={[styles.hourButton, ctx.horaRecogida === hora && styles.hourButtonSelected]}
                    onPress={() => ctx.setHoraRecogida(hora)}
                  >
                    <Text style={[styles.hourButtonText, ctx.horaRecogida === hora && styles.hourButtonTextSelected]}>{hora}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal ({ctx.totalItems} items)</Text>
              <Text style={styles.summaryValue}>${ctx.totalOrden}.00</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.totalLabel}>Total a pagar:</Text>
              <Text style={styles.totalValue}>${ctx.totalOrden}.00</Text>
            </View>

            <TouchableOpacity style={styles.btnConfirmarApartado} onPress={() => {
              if (ctx.carrito.length === 0) return;
              if (ctx.horaRecogida === 'Seleccionar hora') return;
              const nuevaOrden = {
                id: Date.now().toString(),
                items: [...ctx.carrito],
                horaRecogida: ctx.horaRecogida,
                total: ctx.totalOrden,
                fecha: new Date().toLocaleDateString('es-MX'),
                horaCreacion: new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }),
                estado: 'Reservada',
              };
              const nuevas = [nuevaOrden, ...ctx.ordenesReservadas];
              ctx.setOrdenesReservadas(nuevas);
              ctx.guardarOrdenes(nuevas);
              ctx.setCarrito([]);
              ctx.setHoraRecogida('Seleccionar hora');
              navigation.navigate('Pedidos');
            }}>
              <Ionicons name="checkmark-circle" size={20} color="#FFF" />
              <Text style={styles.btnConfirmarApartadoText}>Apartar para las {ctx.horaRecogida}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
