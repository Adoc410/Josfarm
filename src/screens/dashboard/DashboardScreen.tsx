import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../../components/Button';
import { ScreenContainer } from '../../components/ScreenContainer';
import { colors, spacing } from '../../theme/theme';

// Temporary landing screen. The real dashboard is built in the next frontend module.
export default function DashboardScreen() {
  const { user, logout } = useAuth();
  return (
    <ScreenContainer>
      <View style={styles.card}>
        <Text style={styles.hello}>Welcome, {user?.full_name}</Text>
        <Text style={styles.meta}>{user?.phone}</Text>
      </View>
      <Button title="Log out" variant="outline" onPress={logout} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.primaryLight, padding: spacing.lg, borderRadius: 12, marginBottom: spacing.lg },
  hello: { fontSize: 22, fontWeight: '700', color: colors.primaryDark },
  meta: { color: colors.muted, marginTop: spacing.xs },
});
