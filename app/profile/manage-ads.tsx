import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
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
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAds = useCallback(async (pullToRefresh = false) => {
    if (pullToRefresh) setRefreshing(true);
    setError('');
    try {
      setAds(await api.ads.getMine());
    } catch (loadError: any) {
      setError(loadError?.message || 'Could not load your advertisements.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    void loadAds();
  }, [loadAds]));

  if (loading) return <LoadingSpinner fullScreen />;

  const renderItem = ({ item }: { item: SponsoredAd }) => (
    <View style={[styles.card, Shadow.sm]}>
      <View style={styles.cardTop}>
        {item.image_url && !isVideoUrl(item.image_url)
          ? <Image source={{ uri: item.image_url }} style={styles.thumb} contentFit="cover" />
          : <View style={styles.iconWrap}><Ionicons name={isVideoUrl(item.image_url) ? 'videocam' : 'megaphone'} size={22} color={Colors.primary} /></View>}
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
        {item.status === 'active' && item.expires_at && (
          <Text style={styles.meta}>Expires {format(new Date(item.expires_at), 'MMM d, yyyy')}</Text>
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
        ListHeaderComponent={<>
          <Button
            title="Create New Ad"
            onPress={() => router.push('/profile/create-sponsored-ad' as any)}
            icon={<Ionicons name="add" size={18} color="#fff" />}
            style={{ margin: Spacing.base }}
          />
          {!!error && (
            <TouchableOpacity style={styles.errorCard} onPress={() => void loadAds()} activeOpacity={0.8}>
              <Ionicons name="cloud-offline-outline" size={19} color={Colors.destructive} />
              <View style={{ flex: 1 }}><Text style={styles.errorTitle}>Could not refresh ads</Text><Text style={styles.errorText}>{error}</Text></View>
              <Text style={styles.retry}>Retry</Text>
            </TouchableOpacity>
          )}
        </>}
        ListEmptyComponent={
          <EmptyState
            icon="megaphone-outline"
            title="No sponsored ads yet"
            description="Create an image or video campaign and track website-admin approval here."
            actionLabel="Create Ad"
            onAction={() => router.push('/profile/create-sponsored-ad' as any)}
          />
        }
        refreshing={refreshing}
        onRefresh={() => void loadAds(true)}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

function isVideoUrl(url?: string | null) {
  if (!url) return false;
  try {
    return /\.(mp4|mov|avi)(?:[?&#]|$)/i.test(decodeURIComponent(url));
  } catch {
    return /\.(mp4|mov|avi)(?:[?&#]|$)/i.test(url);
  }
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
  errorCard: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: Spacing.base, marginBottom: Spacing.md, padding: 12, borderRadius: Radius.md, backgroundColor: Colors.destructiveLight, borderWidth: 1, borderColor: Colors.destructive },
  errorTitle: { color: Colors.destructive, fontSize: FontSize.sm, fontWeight: FontWeight.bold }, errorText: { color: Colors.text.secondary, fontSize: FontSize.xs, marginTop: 2 }, retry: { color: Colors.destructive, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
});
