import React from 'react';
import {ActivityIndicator, StyleSheet, View} from 'react-native';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {AuthProvider, useAuth} from './src/contexts/AuthContext';
import type {RootStackParamList} from './src/navigation/types';
import AdminProductsScreen from './src/screens/AdminProductsScreen';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import ProductFormScreen from './src/screens/ProductFormScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import UserScreen from './src/screens/UserScreen';
import {colors} from './src/theme/colors';

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNavigator() {
  const {loading} = useAuth();

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          contentStyle: {backgroundColor: colors.background},
          headerShadowVisible: false,
          headerStyle: {backgroundColor: colors.surface},
          headerTintColor: colors.text,
          headerTitleStyle: {fontWeight: '700'},
        }}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{title: 'Vitrine Mobile'}}
        />
        <Stack.Screen
          name="ProductDetails"
          component={ProductDetailsScreen}
          options={{title: 'Detalhes do produto'}}
        />
        <Stack.Screen
          name="User"
          component={UserScreen}
          options={{title: 'Minha conta'}}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{title: 'Entrar'}}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{title: 'Criar conta'}}
        />
        <Stack.Screen
          name="AdminProducts"
          component={AdminProductsScreen}
          options={{title: 'Administrar produtos'}}
        />
        <Stack.Screen
          name="ProductForm"
          component={ProductFormScreen}
          options={({route}) => ({
            title: route.params.productId
              ? 'Editar produto'
              : 'Novo produto',
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
  },
});
