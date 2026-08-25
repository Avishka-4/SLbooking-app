import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../src/lib/theme';
import type { AdPackage } from '../src/lib/types';

export default function AdPricingScreen() {
  const packages: AdPackage[] = [
    { id: 'image-7', name: 'Image Starter', category: 'Image', duration_days: 7, price_lkr: 500 },
    { id: 'image-14', name: 'Image Plus', category: 'Image', duration_days: 14, price_lkr: 1000, is_featured: true },
    { id: 'video-7', name: 'Video Starter', category: 'Video', duration_days: 7, price_lkr: 1000 },
    { id: 'video-14', name: 'Video Plus', category: 'Video', duration_days: 14, price_lkr: 1500 },
  ];

  const renderItem = ({ item }: { item: AdPackage }) => (
    <View style={[styles.card, item.is_featured && styles.cardFeatured, Shadow.md]}>
      {item.is_featured && (
        <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.featuredBanner}>
          <Ionicons name="star" size={12} color="#fff" />
          <Text style={styles.featuredText}>Most Popular</Text>
        </LinearGradient>
      )}
      <View style={styles.cardContent}>
        <Text style={styles.pkgName}>{item.name}</Text>
        {item.category && <Text style={styles.pkgCategory}>{item.category}</Text>}
        <View style={styles.priceRow}>
          <Text style={styles.price}>LKR {Number(item.price_lkr).toLocaleString()}</Text>
        </View>
        <View style={styles.featureRow}>
          <Ionicons name="time-outline" size={16} color={Colors.primary} />
          <Text style={styles.feature}>{item.duration_days} days duration</Text>
        </View>
        <View style={styles.featureRow}>
          <Ionicons name="checkmark-circle-outline" size={16} color={Colors.primary} />
          <Text style={styles.feature}>Sponsored placement in discovery</Text>
        </View>
        {item.is_featured && (
          <View style={styles.featureRow}>
            <Ionicons name="star-outline" size={16} color={Colors.primary} />
            <Text style={styles.feature}>Longer campaign visibility</Text>
          </View>
        )}
        <Button
          title="Get Started"
          onPress={() => router.push('/profile/create-sponsored-ad' as any)}
          variant={item.is_featured ? 'primary' : 'outline'}
          fullWidth
          style={{ marginTop: 16 }}
        />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Boost Your Listings</Text>
        <Text style={styles.heroSub}>Reach more buyers with sponsored ads</Text>
      </View>
      <FlatList
        data={packages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', padding: 60 }}>
            <Text style={{ color: Colors.text.tertiary }}>No packages available</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  hero: {
    backgroundColor: Colors.primary, padding: Spacing.xl, gap: 4,
    alignItems: 'center',
  },
  heroTitle: { fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold, color: '#fff' },
  heroSub: { fontSize: FontSize.base, color: 'rgba(255,255,255,0.85)' },
  list: { padding: Spacing.base, gap: Spacing.md, paddingBottom: 80 },
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    overflow: 'hidden', borderWidth: 1.5, borderColor: Colors.border,
  },
  cardFeatured: { borderColor: Colors.primary },
  featuredBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center',
    paddingVertical: 8,
  },
  featuredText: { fontSize: FontSize.sm, color: '#fff', fontWeight: FontWeight.bold },
  cardContent: { padding: Spacing.lg, gap: Spacing.sm },
  pkgName: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.text.primary },
  pkgCategory: { fontSize: FontSize.sm, color: Colors.text.secondary },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginVertical: 4 },
  price: { fontSize: FontSize['3xl'], fontWeight: FontWeight.extrabold, color: Colors.primary },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  feature: { fontSize: FontSize.sm, color: Colors.text.secondary },
});
