import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/lib/mobileApi';
import { EmptyState } from '../../src/components/EmptyState';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Badge } from '../../src/components/ui/Badge';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { Payment } from '../../src/lib/types';
import { format } from 'date-fns';

const STATUS_VARIANT: Record<string, 'success' | 'warning' | 'destructive' | 'neutral'> = {
  completed: 'success',
  pending: 'warning',
  pending_verification: 'warning',
  failed: 'destructive',
  refunded: 'neutral',
};

export default function PaymentsScreen() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    try {
      const data = await api.payments.getAll();
      setPayments(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, []);

  if (loading) return <LoadingSpinner fullScreen />;

  const renderItem = ({ item }: { item: Payment }) => (
    <View style={[styles.item, Shadow.sm]}>
      <View style={styles.itemIcon}>
        <Ionicons name="receipt-outline" size={22} color={Colors.primary} />
      </View>
      <View style={styles.itemContent}>
        <View style={styles.itemTop}>
          <Text style={styles.itemTitle} numberOfLines={1}>
            {item.listing_title || item.package_name || 'Payment'}
          </Text>
          <Text style={styles.amount}>LKR {Number(item.amount_lkr).toLocaleString()}</Text>
        </View>
        <View style={styles.itemMeta}>
          <Text style={styles.ref}>Ref: {item.payment_ref}</Text>
          <Badge
            label={item.status.replace('_', ' ').toUpperCase()}
            variant={STATUS_VARIANT[item.status] || 'neutral'}
            size="sm"
          />
        </View>
        <Text style={styles.date}>{format(new Date(item.created_at), 'MMM d, yyyy · HH:mm')}</Text>
        {item.payment_method && (
          <Text style={styles.method}>{item.payment_method}</Text>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={payments}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListHeaderComponent={payments.some((payment) => payment.status === 'pending' || payment.status === 'pending_verification') ? (
          <View style={styles.pendingNote}><Ionicons name="time-outline" size={18} color={Colors.warning} /><Text style={styles.pendingText}>Pending transfers are checked automatically while this screen is open.</Text></View>
        ) : null}
        ListEmptyComponent={
          <EmptyState
            icon="receipt-outline"
            title="No payments yet"
            description="Your payment history will appear here"
          />
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, gap: Spacing.sm, paddingBottom: 80 },
  item: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: 14,
  },
  itemIcon: {
    width: 44, height: 44, borderRadius: 14,
    backgroundColor: Colors.primaryLighter,
    alignItems: 'center', justifyContent: 'center',
  },
  itemContent: { flex: 1, gap: 4 },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemTitle: { flex: 1, fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text.primary, marginRight: 8 },
  amount: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.primary },
  itemMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ref: { flex: 1, fontSize: FontSize.xs, color: Colors.text.tertiary },
  date: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  method: { fontSize: FontSize.xs, color: Colors.text.secondary },
  pendingNote: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: Colors.warningLight, borderRadius: Radius.md, padding: 12, marginBottom: Spacing.sm },
  pendingText: { flex: 1, fontSize: FontSize.xs, color: Colors.text.secondary, lineHeight: 17 },
});
