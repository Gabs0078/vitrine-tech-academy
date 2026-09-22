import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import AppButton from '../components/AppButton';
import type {RootStackParamList} from '../navigation/types';
import {getProduct, resolveImageUrl} from '../services/api';
import {colors} from '../theme/colors';
import type {Product} from '../types/Product';
import {formatPrice} from '../utils/formatPrice';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetails'>;

export default function ProductDetailsScreen({navigation, route}: Props) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setProduct(await getProduct(route.params.productId));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Produto não encontrado.',
      );
    } finally {
      setLoading(false);
    }
  }, [route.params.productId]);

  useFocusEffect(
    useCallback(() => {
      loadProduct();
    }, [loadProduct]),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>{error}</Text>
        <AppButton title="Voltar ao catálogo" onPress={navigation.goBack} />
      </View>
    );
  }

  const imageUrl = resolveImageUrl(product.imageUrl);
  const stockText =
    product.stock === 1
      ? '1 unidade disponível'
      : `${product.stock} unidades disponíveis`;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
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
        <Text style={styles.description}>{product.description}</Text>
        <View style={styles.information}>
          <Text style={styles.informationLabel}>Preço</Text>
          <Text style={styles.price}>{formatPrice(product.price)}</Text>
        </View>
        <View style={styles.information}>
          <Text style={styles.informationLabel}>Estoque</Text>
          <Text style={styles.stock}>{stockText}</Text>
        </View>
        <AppButton title="Voltar ao catálogo" onPress={navigation.goBack} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {padding: 20},
  center: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    gap: 20,
    justifyContent: 'center',
    padding: 24,
  },
  imageContainer: {
    alignItems: 'center',
    backgroundColor: '#E8F0FF',
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    height: 220,
    justifyContent: 'center',
    marginBottom: 16,
    overflow: 'hidden',
  },
  image: {height: '100%', resizeMode: 'cover', width: '100%'},
  imageLetter: {color: colors.primary, fontSize: 72, fontWeight: '700'},
  content: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 22,
  },
  category: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  name: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  description: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  information: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    marginBottom: 18,
    paddingTop: 16,
  },
  informationLabel: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 5,
    textTransform: 'uppercase',
  },
  price: {color: colors.text, fontSize: 24, fontWeight: '700'},
  stock: {color: '#15803D', fontSize: 16, fontWeight: '600'},
  errorTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
});
