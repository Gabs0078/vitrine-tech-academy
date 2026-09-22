import React from 'react';
import {StyleSheet, Text, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';

import AppButton from '../components/AppButton';
import {useAuth} from '../contexts/AuthContext';
import type {RootStackParamList} from '../navigation/types';
import {colors} from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'User'>;

export default function UserScreen({navigation}: Props) {
  const {user, logout} = useAuth();

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>Minha conta</Text>
          <Text style={styles.description}>
            Entre para acessar sua conta e os recursos administrativos.
          </Text>
          <View style={styles.buttonSpacing}>
            <AppButton
              title="Entrar"
              onPress={() => navigation.navigate('Login')}
            />
          </View>
          <AppButton
            title="Criar conta"
            onPress={() => navigation.navigate('Register')}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.role}>
          {user.role === 'ADMIN' ? 'Administrador' : 'Usuário'}
        </Text>
        {user.role === 'ADMIN' ? (
          <View style={styles.buttonSpacing}>
            <AppButton
              title="Administrar produtos"
              onPress={() => navigation.navigate('AdminProducts')}
            />
          </View>
        ) : null}
        <AppButton
          title="Sair da conta"
          onPress={async () => {
            await logout();
            navigation.popToTop();
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '700',
    marginBottom: 8,
  },
  email: {color: colors.textSecondary, fontSize: 16, marginBottom: 8},
  role: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 24,
    textTransform: 'uppercase',
  },
  description: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  buttonSpacing: {marginBottom: 12},
});
