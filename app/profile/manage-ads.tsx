import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { api } from '../../src/lib/mobileApi';
import { EmptyState } from '../../src/components/EmptyState';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { SponsoredAd } from '../../src/lib/types';
import { format } from 'date-fns';

export default function ManageAdsScreen() {
  const [ads, setAds] = useState<SponsoredAd[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.ads.getMine()
      .then(setAds)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullScreen />;

  const renderItem = ({ item }: { item: SponsoredAd }) => (
    <View style={[styles.card, Shadow.sm]}>
      <View style={styles.cardTop}>
        {item.image_url ? <Image source={{ uri: item.image_url }} style={styles.thumb} contentFit="cover" /> : <View style={styles.iconWrap}><Ionicons name="megaphone" size={22} color={Colors.primary} /></View>}
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.headline}</Text>
          <Text style={styles.ref}>{item.advertiser_name}{item.payment_ref ? ` - ${item.payment_ref}` : ''}</Text>
        </View>
        <Badge
          label={(item.status || 'pending').toUpperCase()}
          variant={item.status === 'active' ? 'success' : item.status === 'rejected' ? 'destructive' : 'warning'}
          size="sm"
        />
      </View>
      <View style={styles.metaRow}>
        <Ionicons name="calendar-outline" size={13} color={Colors.text.tertiary} />
        {!!item.created_at && <Text style={styles.meta}>{format(new Date(item.created_at), 'MMM d, yyyy')}</Text>}
        {item.duration_days && (
          <>
            <Ionicons name="time-outline" size={13} color={Colors.text.tertiary} />
            <Text style={styles.meta}>{item.duration_days} days</Text>
          </>
        )}
        {item.amount_lkr != null && <Text style={styles.amount}>LKR {Number(item.amount_lkr).toLocaleString()}</Text>}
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
            onPress={() => router.push('/profile/create-sponsored-ad' as any)}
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
            onAction={() => router.push('/profile/create-sponsored-ad' as any)}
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
  thumb: { width: 48, height: 48, borderRadius: 13, backgroundColor: Colors.surfaceElevated },
  name: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary },
  ref: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { fontSize: FontSize.xs, color: Colors.text.secondary },
  amount: { marginLeft: 'auto', fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.primary },
});
