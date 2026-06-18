import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/lib/api';
import { EmptyState } from '../../src/components/EmptyState';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { Payment } from '../../src/lib/types';
import { format } from 'date-fns';

export default function ManageAdsScreen() {
  const [ads, setAds] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.payments.getAll()
      .then((payments) => setAds(payments.filter((p) => p.package_name)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen />;

  const renderItem = ({ item }: { item: Payment }) => (
    <View style={[styles.card, Shadow.sm]}>
      <View style={styles.cardTop}>
        <View style={styles.iconWrap}>
          <Ionicons name="megaphone" size={22} color="#8b5cf6" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.package_name}</Text>
          <Text style={styles.ref}>Ref: {item.payment_ref}</Text>
        </View>
        <Badge
          label={item.status.replace('_', ' ').toUpperCase()}
          variant={item.status === 'completed' ? 'success' : 'warning'}
          size="sm"
        />
      </View>
      <View style={styles.metaRow}>
        <Ionicons name="calendar-outline" size={13} color={Colors.text.tertiary} />
        <Text style={styles.meta}>{format(new Date(item.created_at), 'MMM d, yyyy')}</Text>
        {item.duration_days && (
          <>
            <Ionicons name="time-outline" size={13} color={Colors.text.tertiary} />
            <Text style={styles.meta}>{item.duration_days} days</Text>
          </>
        )}
        <Text style={styles.amount}>LKR {Number(item.amount_lkr).toLocaleString()}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={ads}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <Button
            title="Create New Ad"
            onPress={() => router.push('/profile/create-ad')}
            icon={<Ionicons name="add" size={18} color="#fff" />}
            style={{ margin: Spacing.base }}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon="megaphone-outline"
            title="No active ads"
            description="Boost your listings with sponsored placements"
            actionLabel="Create Ad"
            onAction={() => router.push('/profile/create-ad')}
          />
        }
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.base, gap: Spacing.sm, paddingBottom: 80 },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, gap: Spacing.sm },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: {
    width: 44, height: 44, borderRadius: 13,
    backgroundColor: '#ede9fe', alignItems: 'center', justifyContent: 'center',
  },
  name: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary },
  ref: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { fontSize: FontSize.xs, color: Colors.text.secondary },
  amount: { marginLeft: 'auto', fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.primary },
});
