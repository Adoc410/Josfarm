import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../navigation/types';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/Button';
import { TextField } from '../../components/TextField';
import { ScreenContainer } from '../../components/ScreenContainer';
import { getErrorMessage } from '../../utils/errors';
import { colors, spacing } from '../../theme/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ identifier?: string; password?: string }>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    const e: typeof errors = {};
    if (!identifier.trim()) e.identifier = 'Enter your phone number or email';
    if (!password) e.password = 'Enter your password';
    setErrors(e);
    setServerError('');
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await login(identifier.trim(), password);
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.brand}>JOSFARM</Text>
        <Text style={styles.subtitle}>Sign in to manage your farm</Text>
      </View>

      {!!serverError && <Text style={styles.serverError}>{serverError}</Text>}

      <TextField
        label="Phone number or email"
        value={identifier}
        onChangeText={setIdentifier}
        keyboardType="email-address"
        error={errors.identifier}
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        error={errors.password}
      />

      <Button title="Sign in" onPress={submit} loading={loading} />
      <View style={{ height: spacing.md }} />
      <Button title="Create an account" variant="outline" onPress={() => navigation.navigate('Register')} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginVertical: spacing.xl },
  brand: { fontSize: 32, fontWeight: '800', color: colors.primary, letterSpacing: 1 },
  subtitle: { fontSize: 16, color: colors.muted, marginTop: spacing.sm },
  serverError: {
    backgroundColor: colors.dangerLight,
    color: colors.danger,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
});
