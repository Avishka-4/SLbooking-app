import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing } from '../src/lib/theme';

export default function NotFoundScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Ionicons name="compass-outline" size={80} color={Colors.primary} />
        <Text style={styles.code}>404</Text>
        <Text style={styles.title}>Page not found</Text>
        <Text style={styles.sub}>The screen you're looking for doesn't exist.</Text>
        <Button title="Go Home" onPress={() => router.replace('/(tabs)')} style={{ marginTop: 24 }} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing['3xl'], gap: 12 },
  code: { fontSize: 64, fontWeight: FontWeight.extrabold, color: Colors.text.primary },
  title: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text.primary },
  sub: { fontSize: FontSize.base, color: Colors.text.secondary, textAlign: 'center' },
});
