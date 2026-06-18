import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { api } from '../../src/lib/api';
import { EmptyState } from '../../src/components/EmptyState';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Badge } from '../../src/components/ui/Badge';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { TutoringSubscription } from '../../src/lib/types';
import { format, isAfter } from 'date-fns';

export default function TutoringSubscriptionScreen() {
  const [subs, setSubs] = useState<TutoringSubscription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.tutoring.getMySubscriptions()
      .then(setSubs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen />;

  const renderItem = ({ item }: { item: TutoringSubscription }) => {
    const isActive = isAfter(new Date(item.expires_at), new Date());
    return (
      <View style={[styles.card, Shadow.sm]}>
        <View style={styles.cardTop}>
          <View style={styles.iconWrap}>
            <Ionicons name="school" size={24} color={Colors.categories.tutoring} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.plan}>{item.plan} Plan</Text>
            <Badge label={isActive ? 'ACTIVE' : 'EXPIRED'} variant={isActive ? 'success' : 'neutral'} size="sm" />
          </View>
        </View>
        <View style={styles.dates}>
          <View style={styles.dateItem}>
            <Text style={styles.dateLabel}>Started</Text>
            <Text style={styles.dateValue}>{format(new Date(item.starts_at), 'MMM d, yyyy')}</Text>
          </View>
          <Ionicons name="arrow-forward" size={16} color={Colors.text.tertiary} />
          <View style={styles.dateItem}>
            <Text style={styles.dateLabel}>Expires</Text>
            <Text style={[styles.dateValue, !isActive && styles.expired]}>
              {format(new Date(item.expires_at), 'MMM d, yyyy')}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={subs}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <EmptyState
            icon="school-outline"
            title="No subscriptions"
            description="Subscribe to a tutoring plan to track your progress"
            actionLabel="Browse Tutoring"
            onAction={() => router.push({ pathname: '/(tabs)/explore', params: { category: 'tutoring' } })}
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
  content: { padding: Spacing.base, gap: Spacing.sm, paddingBottom: 80 },
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, gap: Spacing.md,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: '#cffafe',
    alignItems: 'center', justifyContent: 'center',
  },
  plan: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.text.primary, marginBottom: 4 },
  dates: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  dateItem: { flex: 1, gap: 2 },
  dateLabel: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  dateValue: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  expired: { color: Colors.destructive },
});
