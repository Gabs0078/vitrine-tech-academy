import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import type {RootStackParamList} from './src/navigation/types';
import HomeScreen from './src/screens/HomeScreen';
import UserScreen from './src/screens/UserScreen';
import {colors} from './src/theme/colors';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          contentStyle: {
            backgroundColor: colors.background,
          },
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: colors.surface,
          },
          headerTintColor: colors.text,
          headerTitleStyle: {
            fontWeight: '700',
          },
        }}>
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{title: 'Vitrine Mobile'}}
        />

        <Stack.Screen
          name="User"
          component={UserScreen}
          options={{title: 'Minha conta'}}
        />
	<Stack.Screen
  	  name="ProductDetails"
  	  component={ProductDetailsScreen}
  	  options={{title: 'Detalhes do produto'}}
	/>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
