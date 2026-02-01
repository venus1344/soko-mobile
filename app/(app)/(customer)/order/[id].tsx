import { useState, useEffect } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getOrder } from '../../../../src/api/orders';
import { LoadingSpinner } from '../../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../../src/components/ErrorBanner';
import { OrderStatusBadge } from '../../../../src/components/OrderStatusBadge';
import type { Order, OrderAuditAction } from '../../../../src/types/order';
import { formatPrice } from '../../../../src/utils/format';

const auditActionLabels: Record<OrderAuditAction, string> = {
  ORDER_CREATED: 'Order Created',
  STATUS_CHANGED: 'Status Changed',
  DRIVER_ASSIGNED: 'Driver Assigned',
  ORDER_UPDATED: 'Order Updated',
  ORDER_DELETED: 'Order Deleted',
};

const auditDotColors: Record<OrderAuditAction, string> = {
  ORDER_CREATED: 'bg-green-500',
  STATUS_CHANGED: 'bg-blue-500',
  DRIVER_ASSIGNED: 'bg-purple-500',
  ORDER_UPDATED: 'bg-yellow-500',
  ORDER_DELETED: 'bg-red-500',
};

function formatAuditTimestamp(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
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

  if (loading) return <LoadingSpinner />;
  if (!order) return <ErrorBanner message="Order not found" />;

  return (
    <ScrollView className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <View className="p-4 gap-4">
        {/* Header */}
        <View className="bg-white rounded-lg p-4 border border-gray-200">
          <View className="flex-row items-center justify-between">
            <Text className="text-lg font-bold text-gray-900">
              Order #{order.id.slice(0, 8)}
            </Text>
            <OrderStatusBadge status={order.status} />
          </View>
          <Text className="text-sm text-gray-500 mt-2">
            Placed on{' '}
            {new Date(order.createdAt).toLocaleDateString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </View>

        {/* Items */}
        <View className="bg-white rounded-lg p-4 border border-gray-200">
          <Text className="text-sm font-medium text-gray-700 mb-3">Items</Text>
          {order.items.map((item) => (
            <View key={item.id} className="flex-row justify-between py-2 border-b border-gray-100">
              <View className="flex-1">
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
              <Text className="text-base font-semibold text-gray-900">Total</Text>
              <Text className="text-base font-bold text-primary-600">
                {formatPrice(order.totalAmount)}
              </Text>
            </View>
          )}
        </View>

        {/* Delivery Info */}
        {order.deliveryNotes && (
          <View className="bg-white rounded-lg p-4 border border-gray-200">
            <Text className="text-sm font-medium text-gray-700 mb-2">Delivery Notes</Text>
            <Text className="text-sm text-gray-600">{order.deliveryNotes}</Text>
          </View>
        )}

        {order.driverId && (
          <View className="bg-white rounded-lg p-4 border border-gray-200">
            <Text className="text-sm font-medium text-gray-700 mb-2">Driver</Text>
            <Text className="text-sm text-gray-600">Driver ID: {order.driverId.slice(0, 8)}</Text>
          </View>
        )}

        {/* Order History */}
        {order.auditLogs && order.auditLogs.length > 0 && (
          <View className="bg-white rounded-lg p-4 border border-gray-200">
            <Text className="text-sm font-medium text-gray-700 mb-3">Order History</Text>
            {order.auditLogs.map((log, index) => (
              <View key={log.id} className="flex-row gap-3">
                <View className="items-center">
                  <View className={`w-2.5 h-2.5 rounded-full ${auditDotColors[log.action]}`} />
                  {index < order.auditLogs!.length - 1 && (
                    <View className="w-0.5 flex-1 bg-gray-200 my-1" />
                  )}
                </View>
                <View className="flex-1 pb-4">
                  <Text className="text-sm font-semibold text-gray-900">
                    {auditActionLabels[log.action]}
                  </Text>
                  {log.details && (
                    <Text className="text-xs text-gray-600 mt-0.5">{log.details}</Text>
                  )}
                  <Text className="text-xs text-gray-400 mt-1">
                    {log.actorName} · {formatAuditTimestamp(log.createdAt)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
