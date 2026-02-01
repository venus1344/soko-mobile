import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, Dimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { getOrders } from '../../../src/api/orders';
import { assignDriver } from '../../../src/api/orders';
import { useAuth } from '../../../src/auth/AuthContext';
import { ErrorBanner } from '../../../src/components/ErrorBanner';
import { OrderStatusBadge } from '../../../src/components/OrderStatusBadge';
import type { Order } from '../../../src/types/order';
import { formatPrice } from '../../../src/utils/format';

export default function DriverMapScreen() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);

  useEffect(() => {
    requestLocation();
    loadOrders();
  }, []);

  const requestLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission is needed for the map.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);
    } catch {
      setError('Could not get your location.');
    }
  };

  const loadOrders = async () => {
    try {
      setError(null);
      const response = await getOrders(0, 50);
      // Show orders that are pending or confirmed (available for drivers)
      setOrders(response.content.filter((o) => o.status === 'PENDING' || o.status === 'CONFIRMED'));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders');
    }
  };

  const handleAcceptOrder = (order: Order) => {
    Alert.alert('Accept Delivery', `Accept order #${order.id.slice(0, 8)}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Accept',
        onPress: async () => {
          try {
            await assignDriver(order.id, String(user!.id));
            setSelectedOrder(null);
            loadOrders();
            Alert.alert('Accepted', 'Delivery has been assigned to you.');
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to accept order');
          }
        },
      },
    ]);
  };

  const initialRegion = location
    ? {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      }
    : {
        latitude: -1.2921,
        longitude: 36.8219,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };

  return (
    <View className="flex-1">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <MapView
        style={{ width: Dimensions.get('window').width, flex: 1 }}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton
      >
        {orders.map((order) => (
          <Marker
            key={order.id}
            coordinate={{
              latitude: -1.2921 + Math.random() * 0.05 - 0.025,
              longitude: 36.8219 + Math.random() * 0.05 - 0.025,
            }}
            title={`Order #${order.id.slice(0, 8)}`}
            description={`${order.items.length} items - ${order.status}`}
            onPress={() => setSelectedOrder(order)}
          />
        ))}
      </MapView>

      {selectedOrder && (
        <View className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl p-4 shadow-lg border-t border-gray-200">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-lg font-bold text-gray-900">
              Order #{selectedOrder.id.slice(0, 8)}
            </Text>
            <TouchableOpacity onPress={() => setSelectedOrder(null)}>
              <Text className="text-gray-400 text-lg">X</Text>
            </TouchableOpacity>
          </View>
          <View className="flex-row items-center gap-2 mb-2">
            <OrderStatusBadge status={selectedOrder.status} />
            <Text className="text-sm text-gray-500">{selectedOrder.items.length} item(s)</Text>
          </View>
          {selectedOrder.totalAmount != null && (
            <Text className="text-sm text-gray-600 mb-3">
              Total: {formatPrice(selectedOrder.totalAmount)}
            </Text>
          )}
          <TouchableOpacity
            onPress={() => handleAcceptOrder(selectedOrder)}
            className="bg-primary-600 rounded-lg py-3 items-center"
          >
            <Text className="text-white font-semibold">Accept Delivery</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
