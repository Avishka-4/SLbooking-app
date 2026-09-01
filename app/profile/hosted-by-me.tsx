import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { EmptyState } from '../../src/components/EmptyState';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Badge } from '../../src/components/ui/Badge';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import { CATEGORY_LABELS } from '../../src/lib/constants';
import type { Listing } from '../../src/lib/types';

export default function HostedByMeScreen() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const openCreateListing = useCallback(() => {
    router.push('/create-listing');
  }, []);

  const load = useCallback(async () => {
    if (!user) {
      setListings([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }
    try {
      const res = await api.listings.getMine(user.id);
      // Keep an app-side ownership check as well as the API user_id filter. A
      // public listing response must never make another host's post appear in
      // this private management screen.
      setListings(res.data.filter((listing) => listing.user_id === user.id));
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Could not load your listings',
        text2: error?.message || 'Pull down to try again.',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = (listing: Listing) => {
    Alert.alert('Delete Listing', `Delete "${listing.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.listings.delete(listing.id);
            setListings((prev) => prev.filter((l) => l.id !== listing.id));
            Toast.show({ type: 'success', text1: 'Listing deleted' });
          } catch {
            Toast.show({ type: 'error', text1: 'Could not delete' });
          }
        },
      },
    ]);
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const renderItem = ({ item }: { item: Listing }) => {
    const imageUrl = item.images?.[0];
    const statusVariant = item.status === 'active' ? 'success' as const : item.status === 'expired' ? 'neutral' as const : 'warning' as const;

    return (
      <TouchableOpacity
        style={[styles.item, Shadow.sm]}
        onPress={() => router.push(`/listing/${item.id}`)}
        activeOpacity={0.85}
      >
        <Image
          source={{ uri: imageUrl || 'https://via.placeholder.com/90' }}
          style={styles.thumb}
          contentFit="cover"
        />
        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <View style={styles.metaRow}>
            <Badge label={CATEGORY_LABELS[item.category] || item.category} variant="primary" size="sm" />
            <Badge label={item.status.toUpperCase()} variant={statusVariant} size="sm" />
          </View>
          <Text style={styles.price}>LKR {Number(item.price).toLocaleString()}</Text>
          <View style={styles.stats}>
            <Ionicons name="eye-outline" size={12} color={Colors.text.tertiary} />
            <Text style={styles.stat}>{item.view_count} views</Text>
            <Ionicons name="location-outline" size={12} color={Colors.text.tertiary} />
            <Text style={styles.stat}>{item.district}</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.renewBtn]}
            onPress={() => router.push({ pathname: '/checkout/listing', params: { listingId: item.id, category: item.category, title: item.title } } as any)}
          >
            <Ionicons name="refresh-outline" size={18} color={Colors.warning} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => router.push(`/edit-listing/${item.id}`)}
          >
            <Ionicons name="create-outline" size={18} color={Colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => handleDelete(item)}
          >
            <Ionicons name="trash-outline" size={18} color={Colors.destructive} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={listings}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <EmptyState
            icon="home-outline"
            title="No listings yet"
            description="Create your first listing and start earning"
            actionLabel="Create Listing"
            onAction={openCreateListing}
          />
        }
        ListHeaderComponent={
          <View style={[styles.createCard, Shadow.sm]}>
            <View style={styles.createCopy}>
              <Text style={styles.createTitle}>Your listings</Text>
              <Text style={styles.count}>
                {listings.length > 0
                  ? `${listings.length} hosted listing${listings.length !== 1 ? 's' : ''}`
                  : 'Post in Repair Services, Lifestyle, Businesses or Lands'}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.addBtn}
              onPress={openCreateListing}
              activeOpacity={0.82}
              accessibilityRole="button"
              accessibilityLabel="Create a new listing"
            >
              <Ionicons name="add-circle" size={20} color="#fff" />
              <Text style={styles.addText}>Create Listing</Text>
            </TouchableOpacity>
          </View>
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
  createCard: {
    backgroundColor: Colors.surface,
    borderColor: Colors.primaryLighter,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.base,
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  createCopy: { gap: 3 },
  createTitle: { fontSize: FontSize.lg, color: Colors.text.primary, fontWeight: FontWeight.bold },
  count: { fontSize: FontSize.sm, color: Colors.text.secondary, fontWeight: FontWeight.medium },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 11,
  },
  addText: { fontSize: FontSize.sm, color: '#fff', fontWeight: FontWeight.semibold },
  item: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: 12,
  },
  thumb: { width: 80, height: 80, borderRadius: Radius.md },
  info: { flex: 1, gap: 4 },
  title: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  metaRow: { flexDirection: 'row', gap: 6 },
  price: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.primary },
  stats: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stat: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  actions: { gap: 6 },
  actionBtn: {
    width: 36, height: 36, borderRadius: Radius.sm,
    backgroundColor: Colors.primaryLighter,
    alignItems: 'center', justifyContent: 'center',
  },
  deleteBtn: { backgroundColor: Colors.destructiveLight },
  renewBtn: { backgroundColor: Colors.warningLight },
});
