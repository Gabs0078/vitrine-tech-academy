import React, {useCallback, useState} from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {launchImageLibrary} from 'react-native-image-picker';

import AppButton from '../components/AppButton';
import AppInput from '../components/AppInput';
import {useAuth} from '../contexts/AuthContext';
import type {RootStackParamList} from '../navigation/types';
import {
  createProduct,
  getProduct,
  resolveImageUrl,
  updateProduct,
  uploadProductImage,
  type ImageFile,
} from '../services/api';
import {colors} from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductForm'>;

export default function ProductFormScreen({navigation, route}: Props) {
  const productId = route.params.productId;
  const {token, user} = useAuth();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [currentImageUrl, setCurrentImageUrl] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);
  const [loading, setLoading] = useState(Boolean(productId));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadProduct = useCallback(async () => {
    if (!productId) {
      return;
    }

    try {
      const product = await getProduct(productId);
      setName(product.name);
      setDescription(product.description);
      setPrice((product.priceInCents / 100).toFixed(2).replace('.', ','));
      setStock(String(product.stock));
      setCategory(product.category);
      setCurrentImageUrl(resolveImageUrl(product.imageUrl));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível carregar o produto.',
      );
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useFocusEffect(
    useCallback(() => {
      loadProduct();
    }, [loadProduct]),
  );

  async function selectImage() {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
    });

    if (result.didCancel || !result.assets?.[0]) {
      return;
    }

    const asset = result.assets[0];

    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
      Alert.alert('Imagem inválida', 'A imagem deve possuir no máximo 5 MB.');
      return;
    }

    if (!asset.uri || !asset.type) {
      Alert.alert('Imagem inválida', 'Não foi possível ler a imagem selecionada.');
      return;
    }

    const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!acceptedTypes.includes(asset.type)) {
      Alert.alert('Imagem inválida', 'Selecione uma imagem JPG, PNG ou WEBP.');
      return;
    }

    const fallbackExtension =
      asset.type === 'image/png'
        ? 'png'
        : asset.type === 'image/webp'
          ? 'webp'
          : 'jpg';

    setSelectedImage({
      uri: asset.uri,
      type: asset.type,
      name: asset.fileName ?? `produto.${fallbackExtension}`,
    });
  }

  async function handleSubmit() {
    if (!token || user?.role !== 'ADMIN') {
      setError('Sua sessão administrativa não está disponível.');
      return;
    }

    const parsedPrice = Number(price.replace(',', '.'));
    const parsedStock = Number(stock);

    if (
      name.trim().length < 2 ||
      description.trim().length < 10 ||
      category.trim().length < 2 ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice <= 0 ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      setError('Revise os campos. Preço e estoque devem ser valores válidos.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const input = {
        name: name.trim(),
        description: description.trim(),
        priceInCents: Math.round(parsedPrice * 100),
        stock: parsedStock,
        category: category.trim(),
      };

      const product = productId
        ? await updateProduct(productId, input, token)
        : await createProduct(input, token);

      if (selectedImage) {
        await uploadProductImage(product.id, selectedImage, token);
      }

      navigation.goBack();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Não foi possível salvar o produto.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  const previewUri = selectedImage?.uri ?? currentImageUrl;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <AppInput label="Nome" onChangeText={setName} value={name} />
          <AppInput
            label="Descrição"
            multiline
            numberOfLines={4}
            onChangeText={setDescription}
            style={styles.multiline}
            textAlignVertical="top"
            value={description}
          />
          <AppInput
            keyboardType="decimal-pad"
            label="Preço em reais"
            onChangeText={setPrice}
            placeholder="199,90"
            value={price}
          />
          <AppInput
            keyboardType="number-pad"
            label="Estoque"
            onChangeText={setStock}
            value={stock}
          />
          <AppInput
            label="Categoria"
            onChangeText={setCategory}
            value={category}
          />
          {previewUri ? (
            <Image source={{uri: previewUri}} style={styles.preview} />
          ) : null}
          <View style={styles.buttonSpacing}>
            <AppButton title="Selecionar imagem" onPress={selectImage} />
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <AppButton
            disabled={submitting}
            title={submitting ? 'Salvando...' : 'Salvar produto'}
            onPress={handleSubmit}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  container: {padding: 20},
  content: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  multiline: {minHeight: 110},
  preview: {
    borderRadius: 12,
    height: 180,
    marginBottom: 14,
    resizeMode: 'cover',
    width: '100%',
  },
  buttonSpacing: {marginBottom: 16},
  error: {color: '#B91C1C', marginBottom: 16},
  center: {alignItems: 'center', flex: 1, justifyContent: 'center'},
});
