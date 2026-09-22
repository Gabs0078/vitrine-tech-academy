import React from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {resolveImageUrl} from '../services/api';
import {colors} from '../theme/colors';
import type {Product} from '../types/Product';
import {formatPrice} from '../utils/formatPrice';

type ProductCardProps = {
  product: Product;
  onPress: () => void;
};

export default function ProductCard({product, onPress}: ProductCardProps) {
  const imageUrl = resolveImageUrl(product.imageUrl);
  const stockText =
    product.stock === 1
      ? '1 unidade disponível'
      : `${product.stock} unidades disponíveis`;

  return (
    <TouchableOpacity
      accessibilityLabel={`Ver detalhes de ${product.name}`}
      accessibilityRole="button"
      activeOpacity={0.75}
      onPress={onPress}
      style={styles.card}>
      <View style={styles.imageContainer}>
        {imageUrl ? (
          <Image source={{uri: imageUrl}} style={styles.image} />
        ) : (
          <Text style={styles.imageLetter}>
            {product.name.charAt(0).toUpperCase()}
          </Text>
        )}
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
    </TouchableOpacity>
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
  imageContainer: {
    alignItems: 'center',
    backgroundColor: '#E8F0FF',
    justifyContent: 'center',
    width: 104,
  },
  image: {
    height: '100%',
    resizeMode: 'cover',
    width: '100%',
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
