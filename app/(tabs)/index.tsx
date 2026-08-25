import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, RefreshControl, Dimensions, Animated, Pressable,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { ListingCard } from '../../src/components/ListingCard';
import { CategoryCard } from '../../src/components/CategoryCard';
import { StoryCard } from '../../src/components/StoryCard';
import { SearchBar } from '../../src/components/SearchBar';
import { SkeletonCard } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { Listing, Story } from '../../src/lib/types';
import { SL_DISTRICTS } from '../../src/lib/constants';

const { width } = Dimensions.get('window');
const CATEGORIES = ['rental', 'lifestyle', 'business', 'land'];

function AnimatedSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 400, delay, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      {children}
    </Animated.View>
  );
}

function PressableCard({ children, style, onPress }: any) {
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      onPressIn={() => Animated.spring(scale, { toValue: 0.97, useNativeDriver: true, speed: 50 }).start()}
      onPressOut={() => Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start()}
      onPress={() => { Haptics.selectionAsync(); onPress?.(); }}
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

export default function HomeScreen() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [recent, setRecent] = useState<Listing[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [featuredRes, recentRes, storiesRes] = await Promise.all([
        api.listings.getAll({ featured: true, limit: 10 }),
        api.listings.getAll({ limit: 8 }),
        api.stories.getAll({ limit: 5 }),
      ]);
      setFeatured(featuredRes.data);
      setRecent(recentRes.data);
      setStories(storiesRes);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = () => { setRefreshing(true); load(); };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
      >
        {/* Hero Header */}
        <LinearGradient colors={[Colors.primaryDarker, Colors.primaryDark, Colors.primary]} style={styles.hero}>
          {/* Top row: logo + avatar */}
          <View style={styles.heroTop}>
            <Image
              source={require('../../assets/company-logo-splash.png')}
              style={styles.heroLogo}
              contentFit="contain"
              tintColor="#ffffff"
            />
            <TouchableOpacity
              style={styles.notifBtn}
              onPress={() => user ? router.push('/profile/edit') : router.push('/(auth)/login')}
            >
              {user ? (
                <Image
                  source={{ uri: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=10b981&color=fff` }}
                  style={styles.avatar}
                  contentFit="cover"
                />
              ) : (
                <View style={styles.loginPrompt}>
                  <Ionicons name="person-outline" size={18} color="#fff" />
                  <Text style={styles.loginPromptText}>Sign in</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Greeting */}
          <View style={styles.greetingWrap}>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.heroName}>{user?.name?.split(' ')[0] || 'Explorer'} 👋</Text>
            <Text style={styles.heroSub}>Find your perfect listing in Sri Lanka</Text>
          </View>

          {/* Search */}
          <View style={styles.searchWrap}>
            <SearchBar
              placeholder="Search rentals, lifestyle, businesses or lands..."
              readOnly
              onPress={() => { Haptics.selectionAsync(); router.push('/(tabs)/explore'); }}
            />
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {[
              { value: '10K+', label: 'Listings', icon: 'list-outline' },
              { value: '25', label: 'Districts', icon: 'map-outline' },
              { value: '4', label: 'Categories', icon: 'grid-outline' },
            ].map(({ value, label, icon }) => (
              <View key={label} style={styles.statItem}>
                <Ionicons name={icon as any} size={16} color="rgba(255,255,255,0.8)" />
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>

        {/* Categories */}
        <AnimatedSection delay={100}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Browse Categories</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow}>
              {CATEGORIES.map((cat) => (
                <CategoryCard
                  key={cat}
                  category={cat}
                  onPress={() => {
                    Haptics.selectionAsync();
                    router.push({ pathname: '/(tabs)/explore', params: { category: cat } });
                  }}
                />
              ))}
            </ScrollView>
          </View>
        </AnimatedSection>

        {/* Quick Actions */}
        <AnimatedSection delay={150}>
          <View style={[styles.section, styles.quickActions]}>
            <PressableCard
              style={[styles.quickCard, { backgroundColor: Colors.primaryLighter }]}
              onPress={() => user ? router.push('/create-listing' as any) : router.push('/(auth)/login')}
            >
              <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.quickIcon}>
                <Ionicons name="add-circle-outline" size={22} color="#fff" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={styles.quickTitle}>Post Listing</Text>
                <Text style={styles.quickSub}>Choose a live package</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={Colors.primaryDark} />
            </PressableCard>

            <PressableCard
              style={[styles.quickCard, { backgroundColor: '#F4E4E9' }]}
              onPress={() => router.push('/stories/index')}
            >
              <LinearGradient colors={['#A5566E', '#7D4054']} style={styles.quickIcon}>
                <Ionicons name="newspaper-outline" size={20} color="#fff" />
              </LinearGradient>
              <View style={{ flex: 1 }}>
                <Text style={[styles.quickTitle, { color: '#7D4054' }]}>Community</Text>
                <Text style={styles.quickSub}>Read stories</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#7D4054" />
            </PressableCard>
          </View>
        </AnimatedSection>

        {/* Featured Listings */}
        {(loading || featured.length > 0) && (
          <AnimatedSection delay={200}>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons name="star" size={16} color="#f59e0b" />
                  <Text style={styles.sectionTitle}>Featured Listings</Text>
                </View>
                <TouchableOpacity onPress={() => router.push({ pathname: '/(tabs)/explore', params: { featured: 'true' } })}>
                  <Text style={styles.seeAll}>View all</Text>
                </TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.featuredRow}>
                {loading ? [1, 2, 3].map((i) => (
                  <View key={i} style={{ width: width * 0.72, marginRight: 12 }}>
                    <SkeletonCard />
                  </View>
                )) : featured.map((item) => (
                  <View key={item.id} style={{ width: width * 0.72, marginRight: 12 }}>
                    <ListingCard listing={item} horizontal />
                  </View>
                ))}
              </ScrollView>
            </View>
          </AnimatedSection>
        )}

        {/* Recent Listings */}
        <AnimatedSection delay={250}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Listings</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
                <Text style={styles.seeAll}>View all</Text>
              </TouchableOpacity>
            </View>
            {loading ? (
              <View style={styles.grid}>
                {[1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)}
              </View>
            ) : (
              <View style={styles.grid}>
                {recent.map((item) => (
                  <ListingCard key={item.id} listing={item} />
                ))}
              </View>
            )}
          </View>
        </AnimatedSection>

        {/* Community Stories */}
        {stories.length > 0 && (
          <AnimatedSection delay={300}>
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Community Stories</Text>
                <TouchableOpacity onPress={() => router.push('/stories/index')}>
                  <Text style={styles.seeAll}>All stories</Text>
                </TouchableOpacity>
              </View>
              {stories.slice(0, 2).map((story) => (
                <StoryCard key={story.id} story={story} />
              ))}
            </View>
          </AnimatedSection>
        )}

        {/* Districts */}
        <AnimatedSection delay={350}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Browse by District</Text>
              <Ionicons name="map-outline" size={18} color={Colors.text.tertiary} />
            </View>
            <View style={styles.districtGrid}>
              {SL_DISTRICTS.slice(0, 10).map((d) => (
                <TouchableOpacity
                  key={d}
                  style={styles.districtChip}
                  onPress={() => {
                    Haptics.selectionAsync();
                    router.push({ pathname: '/(tabs)/explore', params: { district: d } });
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="location-outline" size={12} color={Colors.primary} />
                  <Text style={styles.districtText}>{d}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </AnimatedSection>

        {/* Ad Banner */}
        <AnimatedSection delay={400}>
          <View style={[styles.section, { paddingBottom: 0 }]}>
            <PressableCard
              style={styles.adBanner}
              onPress={() => router.push('/ad-pricing')}
            >
              <LinearGradient colors={[Colors.primaryDark, Colors.primary, '#315F78']} style={styles.adBannerGrad}>
                <View style={styles.adContent}>
                  <Ionicons name="megaphone-outline" size={28} color="#fff" />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.adTitle}>Boost Your Listing</Text>
                    <Text style={styles.adSub}>Get 10x more views with a featured ad</Text>
                  </View>
                  <View style={styles.adBadge}>
                    <Text style={styles.adBadgeText}>View Plans</Text>
                  </View>
                </View>
              </LinearGradient>
            </PressableCard>
          </View>
        </AnimatedSection>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  hero: { padding: Spacing.base, paddingTop: Spacing.md, paddingBottom: 28 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  heroLogo: { width: 130, height: 50 },
  notifBtn: {},
  avatar: { width: 42, height: 42, borderRadius: 21, borderWidth: 2, borderColor: 'rgba(255,255,255,0.7)' },
  loginPrompt: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: Radius.full,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  loginPromptText: { fontSize: FontSize.xs, color: '#fff', fontWeight: FontWeight.semibold },

  greetingWrap: { marginBottom: Spacing.md },
  greeting: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.85)', fontWeight: FontWeight.medium },
  heroName: { fontSize: FontSize['2xl'], color: '#fff', fontWeight: FontWeight.extrabold, marginTop: 2 },
  heroSub: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)', marginTop: 4 },

  searchWrap: { marginBottom: Spacing.md },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: Radius.lg,
    padding: 14,
  },
  statItem: { alignItems: 'center', gap: 2 },
  statValue: { fontSize: FontSize.lg, fontWeight: FontWeight.extrabold, color: '#fff' },
  statLabel: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)' },

  section: { paddingHorizontal: Spacing.base, paddingTop: Spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text.primary },
  seeAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },

  catRow: { paddingRight: Spacing.base, gap: Spacing.sm },
  featuredRow: { paddingRight: Spacing.base, gap: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },

  quickActions: { flexDirection: 'row', gap: Spacing.sm },
  quickCard: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10,
    borderRadius: Radius.xl, padding: 14,
  },
  quickIcon: {
    width: 42, height: 42, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center',
  },
  quickTitle: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.primaryDarker },
  quickSub: { fontSize: FontSize.xs, color: Colors.text.secondary, marginTop: 1 },

  districtGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  districtChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.full, paddingHorizontal: 11, paddingVertical: 6,
    ...Shadow.sm,
  },
  districtText: { fontSize: FontSize.xs, color: Colors.text.secondary, fontWeight: FontWeight.medium },

  adBanner: { borderRadius: Radius.xl, overflow: 'hidden', ...Shadow.md },
  adBannerGrad: { borderRadius: Radius.xl },
  adContent: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  adTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: '#fff' },
  adSub: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.85)', marginTop: 2 },
  adBadge: { backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 6 },
  adBadgeText: { fontSize: FontSize.xs, color: '#fff', fontWeight: FontWeight.bold },
});
