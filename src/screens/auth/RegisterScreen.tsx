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

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

type Errors = Partial<Record<'fullName' | 'phone' | 'email' | 'password' | 'confirm', string>>;

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = (): Errors => {
    const e: Errors = {};
    if (fullName.trim().length < 2) e.fullName = 'Enter your full name';
    if (!/^\+?\d{9,15}$/.test(phone.replace(/\s/g, ''))) e.phone = 'Enter a valid phone number, e.g. +256700000000';
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Enter a valid email address';
    if (password.length < 8) e.password = 'Password must be at least 8 characters';
    if (confirm !== password) e.confirm = 'Passwords do not match';
    return e;
  };

  const submit = async () => {
    const e = validate();
    setErrors(e);
    setServerError('');
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      await register({
        full_name: fullName.trim(),
        phone: phone.replace(/\s/g, ''),
        email: email.trim() || undefined,
        password,
      });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>Create your account</Text>
      </View>

      {!!serverError && <Text style={styles.serverError}>{serverError}</Text>}

      <TextField label="Full name" value={fullName} onChangeText={setFullName} autoCapitalize="words" error={errors.fullName} />
      <TextField label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+256700000000" error={errors.phone} />
      <TextField label="Email (optional)" value={email} onChangeText={setEmail} keyboardType="email-address" error={errors.email} />
      <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry error={errors.password} />
      <TextField label="Confirm password" value={confirm} onChangeText={setConfirm} secureTextEntry error={errors.confirm} />

      <Button title="Register" onPress={submit} loading={loading} />
      <View style={{ height: spacing.md }} />
      <Button title="I already have an account" variant="outline" onPress={() => navigation.goBack()} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { marginVertical: spacing.lg },
  title: { fontSize: 26, fontWeight: '700', color: colors.text },
  serverError: {
    backgroundColor: colors.dangerLight,
    color: colors.danger,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.md,
  },
});
