import React, {useMemo, useState} from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import AppButton from '../components/AppButton';
import AppInput from '../components/AppInput';
import ProductCard from '../components/ProductCard';
import {mockProducts} from '../data/products';
import type {RootStackParamList} from '../navigation/types';
import {colors} from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function ProductSeparator() {
  return <View style={styles.separator} />;
}

export default function HomeScreen({navigation}: Props) {
  const [search, setSearch] = useState('');

  const filteredProducts = useMemo(() => {
    const normalizedSearch = normalizeText(search.trim());

    if (!normalizedSearch) {
      return mockProducts;
    }

    return mockProducts.filter(product => {
      const searchableContent = normalizeText(
        `${product.name} ${product.category} ${product.description}`,
      );

      return searchableContent.includes(normalizedSearch);
    });
  }, [search]);

  const resultText =
    filteredProducts.length === 1
      ? '1 produto encontrado'
      : `${filteredProducts.length} produtos encontrados`;

  return (
    <FlatList
      contentContainerStyle={styles.listContent}
      data={filteredProducts}
      ItemSeparatorComponent={ProductSeparator}
      keyExtractor={item => String(item.id)}
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Nenhum produto encontrado</Text>
          <Text style={styles.emptyText}>
            Tente pesquisar utilizando outro nome ou categoria.
          </Text>
        </View>
      }
      ListFooterComponent={<View style={styles.footer} />}
      ListHeaderComponent={
        <>
          <View style={styles.introduction}>
            <Text style={styles.eyebrow}>VITRINE MOBILE</Text>
            <Text style={styles.title}>Catálogo de produtos</Text>

            <Text style={styles.description}>
              Consulte os produtos disponíveis e encontre o que procura.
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
      navigation.navigate('ProductDetails', {
        productId: item.id,
      })
    }
  />
)}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    padding: 20,
  },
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
  separator: {
    height: 12,
  },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    padding: 28,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  footer: {
    height: 24,
  },
});
