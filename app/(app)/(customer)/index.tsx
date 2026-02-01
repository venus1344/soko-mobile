import { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput } from 'react-native';
import { getAvailableProducts } from '../../../src/api/products';
import { useCart } from '../../../src/hooks/useCart';
import { LoadingSpinner } from '../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../src/components/ErrorBanner';
import { EmptyState } from '../../../src/components/EmptyState';
import type { ProductMarket } from '../../../src/types/market';
import { formatPrice } from '../../../src/utils/format';

type ViewMode = 'list' | 'grid';

function ListItem({ item, onAdd }: { item: ProductMarket; onAdd: () => void }) {
  return (
    <View className="bg-white rounded-lg p-4 border border-gray-200">
      <View className="flex-row items-center justify-between">
        <View className="flex-1 mr-3">
          <Text className="text-base font-medium text-gray-900">{item.productName}</Text>
          <Text className="text-sm text-gray-500 mt-1">{item.marketName}</Text>
          <Text className="text-sm font-semibold text-primary-600 mt-1">
            {formatPrice(item.effectivePrice)}
          </Text>
        </View>
        <TouchableOpacity onPress={onAdd} className="bg-primary-600 px-4 py-2 rounded-lg">
          <Text className="text-white text-sm font-medium">Add</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function GridItem({ item, onAdd }: { item: ProductMarket; onAdd: () => void }) {
  return (
    <View className="bg-white rounded-lg p-3 border border-gray-200 flex-1">
      <View className="bg-gray-100 rounded-md h-24 items-center justify-center mb-2">
        <Text className="text-3xl">🛒</Text>
      </View>
      <Text className="text-sm font-medium text-gray-900" numberOfLines={2}>
        {item.productName}
      </Text>
      <Text className="text-xs text-gray-500 mt-1" numberOfLines={1}>
        {item.marketName}
      </Text>
      <Text className="text-sm font-semibold text-primary-600 mt-1">
        {formatPrice(item.effectivePrice)}
      </Text>
      <TouchableOpacity onPress={onAdd} className="bg-primary-600 mt-2 py-2 rounded-lg items-center">
        <Text className="text-white text-xs font-medium">Add to Cart</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function ShopHomeScreen() {
  const [products, setProducts] = useState<ProductMarket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const { addItem } = useCart();

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAvailableProducts(0, 100);
      setProducts(response.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const filtered = products.filter((p) =>
    p.productName.toLowerCase().includes(search.toLowerCase())
  );

  const handleAddToCart = (item: ProductMarket) => {
    addItem({
      productId: item.productId,
      productName: item.productName,
      unitPrice: item.effectivePrice,
      marketId: item.marketId,
      marketName: item.marketName,
    });
  };

  if (loading) return <LoadingSpinner />;

  return (
    <View className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      <View className="px-4 pt-4 pb-2 flex-row items-center gap-2">
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search products..."
          className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-base flex-1"
        />
        <TouchableOpacity
          onPress={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
          className="bg-white border border-gray-200 rounded-lg px-3 py-3"
        >
          <Text className="text-lg">{viewMode === 'grid' ? '☰' : '⊞'}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        key={viewMode}
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={viewMode === 'grid' ? 2 : 1}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        columnWrapperStyle={viewMode === 'grid' ? { gap: 12 } : undefined}
        renderItem={({ item }) =>
          viewMode === 'list' ? (
            <ListItem item={item} onAdd={() => handleAddToCart(item)} />
          ) : (
            <GridItem item={item} onAdd={() => handleAddToCart(item)} />
          )
        }
        ListEmptyComponent={<EmptyState message="No products available" />}
        refreshing={loading}
        onRefresh={loadProducts}
      />
    </View>
  );
}
