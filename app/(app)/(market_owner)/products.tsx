import { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Switch } from 'react-native';
import { useRouter } from 'expo-router';
import { getMarkets, getMarketProducts, updateProductInMarket } from '../../../src/api/markets';
import { useAuth } from '../../../src/auth/AuthContext';
import { LoadingSpinner } from '../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../src/components/ErrorBanner';
import { EmptyState } from '../../../src/components/EmptyState';
import type { Market, ProductMarket } from '../../../src/types/market';
import { formatPrice } from '../../../src/utils/format';

export default function MarketProductsScreen() {
  const { user } = useAuth();
  const [market, setMarket] = useState<Market | null>(null);
  const [products, setProducts] = useState<ProductMarket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    loadMarketAndProducts();
  }, []);

  const loadMarketAndProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      // Find the market owned by this user
      const marketsResponse = await getMarkets(0, 50);
      const myMarket = marketsResponse.content.find((m) => m.ownerId === String(user!.id));
      if (!myMarket) {
        setError('No market found for your account.');
        setLoading(false);
        return;
      }
      setMarket(myMarket);
      const productsResponse = await getMarketProducts(myMarket.id, 0, 50);
      setProducts(productsResponse.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async (product: ProductMarket) => {
    if (!market) return;
    try {
      const updated = await updateProductInMarket(market.id, product.productId, {
        isAvailable: !product.isAvailable,
      });
      setProducts((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update product');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <View className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {market && (
        <View className="bg-white px-4 py-3 border-b border-gray-200">
          <Text className="text-lg font-bold text-gray-900">{market.name}</Text>
          <Text className="text-sm text-gray-500">{market.address}, {market.city}</Text>
        </View>
      )}

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        ListHeaderComponent={
          market ? (
            <TouchableOpacity
              onPress={() => router.push('/(app)/(market_owner)/product-add')}
              className="bg-primary-600 rounded-lg py-3 items-center mb-2"
            >
              <Text className="text-white font-semibold">+ Add Product</Text>
            </TouchableOpacity>
          ) : null
        }
        renderItem={({ item }) => (
          <View className="bg-white rounded-lg p-4 border border-gray-200">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900">{item.productName}</Text>
                <Text className="text-sm text-primary-600 mt-1">
                  {formatPrice(item.effectivePrice)}
                  {item.priceOverride != null && (
                    <Text className="text-xs text-gray-400"> (override)</Text>
                  )}
                </Text>
                <Text className="text-xs text-gray-500 mt-1">
                  Stock: {item.stockQuantity}
                </Text>
              </View>
              <View className="items-center">
                <Switch
                  value={item.isAvailable}
                  onValueChange={() => handleToggleAvailability(item)}
                  trackColor={{ false: '#d1d5db', true: '#86efac' }}
                  thumbColor={item.isAvailable ? '#16a34a' : '#9ca3af'}
                />
                <Text className="text-xs text-gray-500 mt-1">
                  {item.isAvailable ? 'Available' : 'Unavailable'}
                </Text>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={<EmptyState message="No products in your market" />}
        refreshing={loading}
        onRefresh={loadMarketAndProducts}
      />
    </View>
  );
}
