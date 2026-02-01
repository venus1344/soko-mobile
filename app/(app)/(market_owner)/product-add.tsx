import { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { getProducts } from '../../../src/api/products';
import { getMarkets, addProductToMarket } from '../../../src/api/markets';
import { useAuth } from '../../../src/auth/AuthContext';
import { LoadingSpinner } from '../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../src/components/ErrorBanner';
import { EmptyState } from '../../../src/components/EmptyState';
import type { Product } from '../../../src/types/product';
import { formatPrice } from '../../../src/utils/format';

export default function AddProductScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [marketId, setMarketId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [marketsRes, productsRes] = await Promise.all([
        getMarkets(0, 50),
        getProducts(0, 100),
      ]);
      const myMarket = marketsRes.content.find((m) => m.ownerId === String(user!.id));
      if (!myMarket) {
        setError('No market found for your account.');
        setLoading(false);
        return;
      }
      setMarketId(myMarket.id);
      setProducts(productsRes.content.filter((p) => !p.archived));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (product: Product) => {
    if (!marketId) return;
    try {
      setAdding(product.id);
      setError(null);
      await addProductToMarket(marketId, {
        productId: product.id,
        stockQuantity: 0,
        isAvailable: true,
      });
      Alert.alert('Added', `${product.name} has been added to your market.`, [
        { text: 'OK', onPress: () => router.back() },
        { text: 'Add More' },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add product');
    } finally {
      setAdding(null);
    }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <View className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <View className="px-4 pt-4 pb-2">
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search products..."
          className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-base"
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <View className="bg-white rounded-lg p-4 border border-gray-200">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-base font-medium text-gray-900">{item.name}</Text>
                {item.description && (
                  <Text className="text-sm text-gray-500 mt-1" numberOfLines={1}>
                    {item.description}
                  </Text>
                )}
                <Text className="text-sm text-primary-600 mt-1">
                  {formatPrice(item.price)}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => handleAdd(item)}
                disabled={adding === item.id}
                className={`px-4 py-2 rounded-lg ${adding === item.id ? 'bg-primary-400' : 'bg-primary-600'}`}
              >
                <Text className="text-white text-sm font-medium">
                  {adding === item.id ? '...' : 'Add'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={<EmptyState message="No products found" />}
      />
    </View>
  );
}
