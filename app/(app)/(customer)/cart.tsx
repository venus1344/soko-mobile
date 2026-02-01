import { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useCart } from '../../../src/hooks/useCart';
import { createOrder } from '../../../src/api/orders';
import { getAllAddresses } from '../../../src/api/addresses';
import { EmptyState } from '../../../src/components/EmptyState';
import { ErrorBanner } from '../../../src/components/ErrorBanner';
import type { CustomerAddress } from '../../../src/types/address';
import { formatPrice } from '../../../src/utils/format';

export default function CartScreen() {
  const { items, removeItem, updateQuantity, clear, total, itemCount } = useCart();
  const [addresses, setAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      const data = await getAllAddresses();
      setAddresses(data);
      const defaultAddr = data.find((a) => a.isDefault);
      if (defaultAddr) setSelectedAddressId(defaultAddr.id);
    } catch {
      // Addresses are optional
    }
  };

  const handleSubmitOrder = async () => {
    if (items.length === 0) return;

    try {
      setSubmitting(true);
      setError(null);
      await createOrder({
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        deliveryAddressId: selectedAddressId ?? undefined,
        deliveryNotes: deliveryNotes.trim() || undefined,
      });
      clear();
      Alert.alert('Order Placed', 'Your order has been submitted successfully.', [
        { text: 'View Orders', onPress: () => router.push('/(app)/(customer)/orders') },
        { text: 'OK' },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <View className="flex-1 bg-gray-50">
        <EmptyState message="Your cart is empty" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <FlatList
        data={items}
        keyExtractor={(item) => item.productId}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <View className="bg-white rounded-lg p-4 border border-gray-200">
            <View className="flex-row justify-between items-start">
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900">{item.productName}</Text>
                <Text className="text-sm text-gray-500">{item.marketName}</Text>
                <Text className="text-sm text-primary-600 mt-1">
                  {formatPrice(item.unitPrice)} each
                </Text>
              </View>
              <TouchableOpacity onPress={() => removeItem(item.productId)}>
                <Text className="text-red-500 text-sm">Remove</Text>
              </TouchableOpacity>
            </View>
            <View className="flex-row items-center mt-3 gap-3">
              <TouchableOpacity
                onPress={() => updateQuantity(item.productId, item.quantity - 1)}
                className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center"
              >
                <Text className="text-lg font-bold text-gray-600">-</Text>
              </TouchableOpacity>
              <Text className="text-base font-medium w-8 text-center">{item.quantity}</Text>
              <TouchableOpacity
                onPress={() => updateQuantity(item.productId, item.quantity + 1)}
                className="w-8 h-8 bg-gray-100 rounded-full items-center justify-center"
              >
                <Text className="text-lg font-bold text-gray-600">+</Text>
              </TouchableOpacity>
              <Text className="text-base font-semibold text-gray-900 ml-auto">
                {formatPrice(item.unitPrice * item.quantity)}
              </Text>
            </View>
          </View>
        )}
        ListFooterComponent={
          <View className="mt-4 gap-4">
            {/* Delivery Address */}
            <View className="bg-white rounded-lg p-4 border border-gray-200">
              <Text className="text-sm font-medium text-gray-700 mb-2">Delivery Address</Text>
              {addresses.length > 0 ? (
                addresses.map((addr) => (
                  <TouchableOpacity
                    key={addr.id}
                    onPress={() => setSelectedAddressId(addr.id)}
                    className={`p-3 rounded-lg border mb-2 ${
                      selectedAddressId === addr.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200'
                    }`}
                  >
                    <Text className="text-sm font-medium text-gray-900">{addr.label}</Text>
                    <Text className="text-xs text-gray-500">{addr.address}, {addr.city}</Text>
                  </TouchableOpacity>
                ))
              ) : (
                <Text className="text-sm text-gray-400">No saved addresses</Text>
              )}
            </View>

            {/* Delivery Notes */}
            <View className="bg-white rounded-lg p-4 border border-gray-200">
              <Text className="text-sm font-medium text-gray-700 mb-2">Delivery Notes</Text>
              <TextInput
                value={deliveryNotes}
                onChangeText={setDeliveryNotes}
                placeholder="Any special instructions..."
                multiline
                numberOfLines={3}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
                textAlignVertical="top"
              />
            </View>

            {/* Order Summary */}
            <View className="bg-white rounded-lg p-4 border border-gray-200">
              <View className="flex-row justify-between mb-2">
                <Text className="text-sm text-gray-600">Items ({itemCount})</Text>
                <Text className="text-sm font-medium text-gray-900">{formatPrice(total)}</Text>
              </View>
              <View className="border-t border-gray-100 pt-2 mt-2 flex-row justify-between">
                <Text className="text-base font-semibold text-gray-900">Total</Text>
                <Text className="text-base font-bold text-primary-600">{formatPrice(total)}</Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={handleSubmitOrder}
              disabled={submitting}
              className={`rounded-lg py-3.5 items-center mb-8 ${
                submitting ? 'bg-primary-400' : 'bg-primary-600'
              }`}
            >
              <Text className="text-white font-semibold text-base">
                {submitting ? 'Placing Order...' : 'Place Order'}
              </Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}
