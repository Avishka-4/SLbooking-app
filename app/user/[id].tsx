import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/lib/mobileApi';
import { ListingCard } from '../../src/components/ListingCard';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { EmptyState } from '../../src/components/EmptyState';
import { Colors, FontSize, FontWeight, Radius, Shadow, Spacing } from '../../src/lib/theme';
import type { Listing, PublicUser } from '../../src/lib/types';
import { format } from 'date-fns';

export default function PublicProfileScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [profile, setProfile] = useState<PublicUser | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const load = useCallback(async () => {
    if (!id) return;
    try {
      const [user, listingResult] = await Promise.all([api.users.getProfile(id), api.listings.getAll({ user_id: id, limit: 50 })]);
      setProfile(user); setListings(listingResult.data);
    } finally { setLoading(false); setRefreshing(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);
  if (loading) return <LoadingSpinner fullScreen />;
  if (!profile) return <SafeAreaView style={styles.safe}><EmptyState icon="person-outline" title="Profile unavailable" description="This public profile could not be loaded." /></SafeAreaView>;
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <FlatList data={listings} numColumns={2} keyExtractor={(item) => item.id} columnWrapperStyle={styles.row} contentContainerStyle={styles.content} renderItem={({ item }) => <View style={styles.col}><ListingCard listing={item} /></View>}
        ListHeaderComponent={<View style={[styles.profile, Shadow.sm]}><Image source={{ uri: profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&background=1F7A5A&color=fff` }} style={styles.avatar} /><Text style={styles.name}>{profile.name}</Text>{profile.joinedDate && <View style={styles.joined}><Ionicons name="calendar-outline" size={13} color={Colors.text.tertiary} /><Text style={styles.joinedText}>Member since {format(new Date(profile.joinedDate), 'MMM yyyy')}</Text></View>}{profile.bio && <Text style={styles.bio}>{profile.bio}</Text>}<Text style={styles.heading}>Active listings</Text></View>}
        ListEmptyComponent={<EmptyState icon="albums-outline" title="No active listings" description="This user has no public active listings right now." />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background }, content: { padding: Spacing.base, paddingBottom: 50 }, profile: { alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.xl, marginBottom: Spacing.lg, gap: 6 }, avatar: { width: 92, height: 92, borderRadius: 46, borderWidth: 3, borderColor: Colors.primaryLight },
  name: { color: Colors.text.primary, fontSize: FontSize.xl, fontWeight: FontWeight.extrabold }, joined: { flexDirection: 'row', alignItems: 'center', gap: 4 }, joinedText: { color: Colors.text.tertiary, fontSize: FontSize.xs }, bio: { color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 21, textAlign: 'center', marginTop: 7 }, heading: { alignSelf: 'flex-start', color: Colors.text.primary, fontSize: FontSize.md, fontWeight: FontWeight.bold, marginTop: Spacing.lg }, row: { gap: 12 }, col: { flex: 1 },
});
