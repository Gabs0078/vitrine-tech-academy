import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import AppButton from '../components/AppButton';
import AppInput from '../components/AppInput';
import ProductCard from '../components/ProductCard';
import type {RootStackParamList} from '../navigation/types';
import {listProducts} from '../services/api';
import {colors} from '../theme/colors';
import type {Product} from '../types/Product';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

function ProductSeparator() {
  return <View style={styles.separator} />;
}

export default function HomeScreen({navigation}: Props) {
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async () => {
    try {
      setError('');
      setProducts(await listProducts(search));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível carregar os produtos.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search]);

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(loadProducts, 300);
      return () => clearTimeout(timeout);
    }, [loadProducts]),
  );

  const resultText =
    products.length === 1
      ? '1 produto encontrado'
      : `${products.length} produtos encontrados`;

  return (
    <FlatList
      contentContainerStyle={styles.listContent}
      data={products}
      ItemSeparatorComponent={ProductSeparator}
      keyExtractor={item => String(item.id)}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadProducts();
          }}
        />
      }
      ListEmptyComponent={
        loading ? (
          <ActivityIndicator color={colors.primary} size="large" />
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              {error || 'Nenhum produto encontrado'}
            </Text>
            <Text style={styles.emptyText}>
              {error
                ? 'Confira se a API está acessível e tente novamente.'
                : 'Tente pesquisar utilizando outro nome ou categoria.'}
            </Text>
            {error ? (
              <AppButton title="Tentar novamente" onPress={loadProducts} />
            ) : null}
          </View>
        )
      }
      ListFooterComponent={<View style={styles.footer} />}
      ListHeaderComponent={
        <>
          <View style={styles.introduction}>
            <Text style={styles.eyebrow}>VITRINE MOBILE</Text>
            <Text style={styles.title}>Catálogo de produtos</Text>
            <Text style={styles.description}>
              Produtos carregados diretamente da API e do banco SQLite.
            </Text>
            <AppButton
              title="Minha conta"
              onPress={() => navigation.navigate('User')}
            />
          </View>
          <AppInput
            autoCapitalize="none"
            autoCorrect={false}
            label="Pesquisar"
            onChangeText={setSearch}
            placeholder="Nome, categoria ou descrição"
            returnKeyType="search"
            value={search}
          />
          <Text style={styles.resultText}>{resultText}</Text>
        </>
      }
      renderItem={({item}) => (
        <ProductCard
          product={item}
          onPress={() =>
            navigation.navigate('ProductDetails', {productId: item.id})
          }
        />
      )}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {padding: 20},
  introduction: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    padding: 22,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 10,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
  },
  resultText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  separator: {height: 12},
  empty: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    padding: 28,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  footer: {height: 24},
});
