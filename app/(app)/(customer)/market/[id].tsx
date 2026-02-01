import { useState, useEffect } from 'react';
import { View, Text, FlatList } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { getMarket, getAvailableMarketProducts } from '../../../../src/api/markets';
import { useCart } from '../../../../src/hooks/useCart';
import { LoadingSpinner } from '../../../../src/components/LoadingSpinner';
import { ErrorBanner } from '../../../../src/components/ErrorBanner';
import { EmptyState } from '../../../../src/components/EmptyState';
import { ProductCard } from '../../../../src/components/ProductCard';
import type { Market } from '../../../../src/types/market';
import type { ProductMarket } from '../../../../src/types/market';

export default function MarketDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [market, setMarket] = useState<Market | null>(null);
  const [products, setProducts] = useState<ProductMarket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { addItem } = useCart();

  useEffect(() => {
    if (id) loadMarketData();
  }, [id]);

  const loadMarketData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [marketData, productsData] = await Promise.all([
        getMarket(id!),
        getAvailableMarketProducts(id!, 0, 50),
      ]);
      setMarket(marketData);
      setProducts(productsData.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load market');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <View className="flex-1 bg-gray-50">
      {error && <ErrorBanner message={error} onDismiss={() => setError(null)} />}

      {market && (
        <View className="bg-white px-4 py-4 border-b border-gray-200">
          <Text className="text-xl font-bold text-gray-900">{market.name}</Text>
          <Text className="text-sm text-gray-500 mt-1">{market.address}, {market.city}</Text>
          {market.contactPhone && (
            <Text className="text-sm text-gray-500 mt-1">{market.contactPhone}</Text>
          )}
        </View>
      )}

      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onAddToCart={() =>
              addItem({
                productId: item.productId,
                productName: item.productName,
                unitPrice: item.effectivePrice,
                marketId: item.marketId,
                marketName: item.marketName,
              })
            }
          />
        )}
        ListEmptyComponent={<EmptyState message="No products available" />}
        refreshing={loading}
        onRefresh={loadMarketData}
      />
    </View>
  );
}
