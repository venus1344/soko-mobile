import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getOrder, updateOrderStatus } from '../../../../src/api/orders';
import { LoadingSpinner } from '../../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../../src/components/ErrorBanner';
import { OrderStatusBadge } from '../../../../src/components/OrderStatusBadge';
import type { Order, OrderStatus } from '../../../../src/types/order';
import { formatPrice } from '../../../../src/utils/format';

const statusFlow: Record<string, OrderStatus> = {
  CONFIRMED: 'IN_TRANSIT',
  PROCESSING: 'IN_TRANSIT',
  IN_TRANSIT: 'DELIVERED',
};

export default function DeliveryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) loadOrder();
  }, [id]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getOrder(id!);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load order');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = () => {
    if (!order) return;
    const nextStatus = statusFlow[order.status];
    if (!nextStatus) return;

    const label = nextStatus === 'IN_TRANSIT' ? 'Start Delivery' : 'Mark Delivered';
    Alert.alert('Update Status', `${label}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: label,
        onPress: async () => {
          try {
            setUpdating(true);
            setError(null);
            const updated = await updateOrderStatus(order.id, nextStatus);
            setOrder(updated);
            if (nextStatus === 'DELIVERED') {
              Alert.alert('Delivered', 'Order has been marked as delivered.');
            }
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update status');
          } finally {
            setUpdating(false);
          }
        },
      },
    ]);
  };

  if (loading) return <LoadingSpinner />;
  if (!order) return <ErrorBanner message="Order not found" />;

  const nextStatus = statusFlow[order.status];

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <View className="p-4 gap-4">
        <View className="bg-white rounded-lg p-4 border border-gray-200">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-bold text-gray-900">
              Order #{order.id.slice(0, 8)}
            </Text>
            <OrderStatusBadge status={order.status} />
          </View>
          <Text className="text-sm text-gray-500 mt-2">
            {new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        <View className="bg-white rounded-lg p-4 border border-gray-200">
          <Text className="text-sm font-medium text-gray-700 mb-3">Items</Text>
          {order.items.map((item) => (
            <View key={item.id} className="flex-row justify-between py-2 border-b border-gray-100">
              <View>
                <Text className="text-sm text-gray-900">{item.productName || item.productId.slice(0, 8)}</Text>
                <Text className="text-xs text-gray-500">Qty: {item.quantity}</Text>
              </View>
              <Text className="text-sm font-medium text-gray-900">
                {formatPrice(item.unitPrice * item.quantity)}
              </Text>
            </View>
          ))}
          {order.totalAmount != null && (
            <View className="flex-row justify-between pt-3 mt-2">
              <Text className="text-base font-semibold">Total</Text>
              <Text className="text-base font-bold text-primary-600">
                {formatPrice(order.totalAmount)}
              </Text>
            </View>
          )}
        </View>

        {order.deliveryNotes && (
          <View className="bg-white rounded-lg p-4 border border-gray-200">
            <Text className="text-sm font-medium text-gray-700 mb-2">Delivery Notes</Text>
            <Text className="text-sm text-gray-600">{order.deliveryNotes}</Text>
          </View>
        )}

        {nextStatus && (
          <TouchableOpacity
            onPress={handleStatusUpdate}
            disabled={updating}
            className={`rounded-lg py-3.5 items-center ${
              updating ? 'bg-primary-400' : 'bg-primary-600'
            }`}
          >
            <Text className="text-white font-semibold">
              {updating
                ? 'Updating...'
                : nextStatus === 'IN_TRANSIT'
                  ? 'Start Delivery'
                  : 'Mark as Delivered'}
            </Text>
          </TouchableOpacity>
        )}

        {order.status === 'DELIVERED' && (
          <View className="bg-green-50 rounded-lg p-4 border border-green-200 items-center">
            <Text className="text-green-700 font-medium">This order has been delivered</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
