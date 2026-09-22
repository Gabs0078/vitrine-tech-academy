import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {colors} from '../theme/colors';
import type {Product} from '../types/Product';

type ProductCardProps = {
  product: Product;
};

function formatPrice(price: number) {
  const formattedPrice = price
    .toFixed(2)
    .replace('.', ',')
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `R$ ${formattedPrice}`;
}

export default function ProductCard({product}: ProductCardProps) {
  const stockText =
    product.stock === 1
      ? '1 unidade disponível'
      : `${product.stock} unidades disponíveis`;

  return (
    <View style={styles.card}>
      <View style={styles.imagePlaceholder}>
        <Text style={styles.imageLetter}>
          {product.name.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.category}>{product.category}</Text>

        <Text style={styles.name}>{product.name}</Text>

        <Text numberOfLines={2} style={styles.description}>
          {product.description}
        </Text>

        <Text style={styles.price}>{formatPrice(product.price)}</Text>
        <Text style={styles.stock}>{stockText}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  imagePlaceholder: {
    alignItems: 'center',
    backgroundColor: '#E8F0FF',
    justifyContent: 'center',
    width: 104,
  },
  imageLetter: {
    color: colors.primary,
    fontSize: 36,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  category: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  name: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  price: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  stock: {
    color: '#15803D',
    fontSize: 12,
    marginTop: 4,
  },
});
