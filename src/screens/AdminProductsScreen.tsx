import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import AppButton from '../components/AppButton';
import {useAuth} from '../contexts/AuthContext';
import type {RootStackParamList} from '../navigation/types';
import {deleteProduct, listProducts} from '../services/api';
import {colors} from '../theme/colors';
import type {Product} from '../types/Product';
import {formatPrice} from '../utils/formatPrice';

type Props = NativeStackScreenProps<RootStackParamList, 'AdminProducts'>;

export default function AdminProductsScreen({navigation}: Props) {
  const {user, token} = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async () => {
    try {
      setError('');
      setProducts(await listProducts());
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível carregar os produtos.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [loadProducts]),
  );

  if (user?.role !== 'ADMIN' || !token) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>Acesso exclusivo para administradores.</Text>
      </View>
    );
  }

  function confirmDelete(product: Product) {
    const authToken = token;

    if (!authToken) {
      return;
    }

    Alert.alert(
      'Excluir produto',
      `Deseja excluir “${product.name}”?`,
      [
        {text: 'Cancelar', style: 'cancel'},
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProduct(product.id, authToken);
              await loadProducts();
            } catch (requestError) {
              Alert.alert(
                'Erro',
                requestError instanceof Error
                  ? requestError.message
                  : 'Não foi possível excluir o produto.',
              );
            }
          },
        },
      ],
    );
  }

  return (
    <FlatList
      contentContainerStyle={styles.list}
      data={products}
      keyExtractor={item => String(item.id)}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.title}>Produtos cadastrados</Text>
          <AppButton
            title="Adicionar produto"
            onPress={() => navigation.navigate('ProductForm', {})}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
      }
      ListEmptyComponent={
        loading ? (
          <ActivityIndicator color={colors.primary} size="large" />
        ) : (
          <Text style={styles.empty}>Nenhum produto cadastrado.</Text>
        )
      }
      renderItem={({item}) => (
        <View style={styles.card}>
          <View style={styles.cardContent}>
            <Text style={styles.productName}>{item.name}</Text>
            <Text style={styles.productInfo}>
              {formatPrice(item.price)} • Estoque: {item.stock}
            </Text>
          </View>
          <View style={styles.actions}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('ProductForm', {productId: item.id})
              }>
              <Text style={styles.edit}>Editar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => confirmDelete(item)}>
              <Text style={styles.delete}>Excluir</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {padding: 20},
  header: {gap: 14, marginBottom: 18},
  title: {color: colors.text, fontSize: 24, fontWeight: '700'},
  card: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 10,
    padding: 16,
  },
  cardContent: {flex: 1},
  productName: {color: colors.text, fontSize: 17, fontWeight: '700'},
  productInfo: {color: colors.textSecondary, marginTop: 5},
  actions: {alignItems: 'flex-end', gap: 12, marginLeft: 12},
  edit: {color: colors.primary, fontWeight: '700'},
  delete: {color: '#B91C1C', fontWeight: '700'},
  center: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  error: {color: '#B91C1C', textAlign: 'center'},
  empty: {color: colors.textSecondary, textAlign: 'center'},
});
