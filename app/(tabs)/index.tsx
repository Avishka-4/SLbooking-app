import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  RefreshControl, Dimensions, Animated, StyleProp, ViewStyle,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { ListingCard } from '../../src/components/ListingCard';
import { CategoryCard } from '../../src/components/CategoryCard';
import { SearchBar } from '../../src/components/SearchBar';
import { SkeletonCard } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { Listing, ListingCategory } from '../../src/lib/types';

const { width } = Dimensions.get('window');
const CATEGORY_GROUPS: Array<{
  title: string;
  subtitle: string;
  categories: ListingCategory[];
}> = [
  { title: 'Services', subtitle: 'Repair & lifestyle services', categories: ['repair', 'lifestyle'] },
  { title: 'Market', subtitle: 'Businesses & lands', categories: ['business', 'land'] },
];

function AnimatedSection({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(16)).current;
  const scaleAnim = useRef(new Animated.Value(0.985)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 420, delay, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 10, delay, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 90, friction: 11, delay, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }, { scale: scaleAnim }] }}
    >
      {children}
    </Animated.View>
  );
}

function AnimatedAction({
  children,
  onPress,
  style,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel: string;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      tension: 260,
      friction: 16,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        style={style}
        onPress={() => {
          Haptics.selectionAsync();
          onPress();
        }}
        onPressIn={() => animateTo(0.94)}
        onPressOut={() => animateTo(1)}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
}

function MotionSurface({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      tension: 240,
      friction: 18,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      style={[style, { transform: [{ scale }] }]}
      onTouchStart={() => animateTo(0.985)}
      onTouchEnd={() => animateTo(1)}
      onTouchCancel={() => animateTo(1)}
    >
      {children}
    </Animated.View>
  );
}

export default function HomeScreen() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState<Listing[]>([]);
  const [recent, setRecent] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [featuredRes, recentRes] = await Promise.all([
        api.listings.getAll({ featured: true, limit: 10 }),
        api.listings.getAll({ limit: 4 }),
      ]);
      setFeatured(featuredRes.data);
      setRecent(recentRes.data.slice(0, 4));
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
          <AnimatedSection delay={40}>
            {/* Greeting and public shortcuts */}
            <View style={styles.heroTop}>
              <View style={styles.greetingWrap}>
                <Text style={styles.greeting}>{greeting()},</Text>
                <Text style={styles.heroName}>{user?.name?.split(' ')[0] || 'Explorer'}</Text>
              </View>
              <View style={styles.heroActions}>
                <AnimatedAction
                  style={[styles.heroAction, styles.heroIconAction]}
                  onPress={() => router.push('/(tabs)/messages')}
                  accessibilityLabel="Messages"
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={17} color="#fff" />
                </AnimatedAction>
                <AnimatedAction
                  style={styles.heroAction}
                  onPress={() => router.push('/stories')}
                  accessibilityLabel="Blogs"
                >
                  <Text style={styles.heroActionText}>Blogs</Text>
                </AnimatedAction>
              </View>
            </View>
            <Text style={styles.heroSub}>Find your perfect listing in Sri Lanka</Text>

            {/* Search */}
            <View style={styles.searchWrap}>
              <SearchBar
                placeholder="Search repair services, lifestyle, businesses or lands..."
                readOnly
                onPress={() => { Haptics.selectionAsync(); router.push('/(tabs)/explore'); }}
              />
            </View>
          </AnimatedSection>

        </LinearGradient>

        {/* Categories */}
        <AnimatedSection delay={100}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Explore SLbooking</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/explore')}>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.categoryGroups}>
              {CATEGORY_GROUPS.map((group, groupIndex) => (
                <AnimatedSection key={group.title} delay={140 + (groupIndex * 70)}>
                  <MotionSurface style={styles.categoryGroup}>
                    <Text style={styles.categoryGroupTitle}>{group.title}</Text>
                    <Text style={styles.categoryGroupSubtitle}>{group.subtitle}</Text>
                    <View style={styles.categoryRow}>
                      {group.categories.map((category) => (
                        <CategoryCard
                          key={category}
                          category={category}
                          onPress={() => router.push({ pathname: '/(tabs)/explore', params: { category } })}
                        />
                      ))}
                    </View>
                  </MotionSurface>
                </AnimatedSection>
              ))}
            </View>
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
                  <MotionSurface key={item.id} style={{ width: width * 0.72, marginRight: 12 }}>
                    <ListingCard listing={item} horizontal />
                  </MotionSurface>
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
                  <MotionSurface key={item.id}>
                    <ListingCard listing={item} />
                  </MotionSurface>
                ))}
              </View>
            )}
          </View>
        </AnimatedSection>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  hero: { padding: Spacing.base, paddingTop: Spacing.md, paddingBottom: Spacing.xl },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: Spacing.sm },
  greetingWrap: { flex: 1 },
  greeting: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.85)', fontWeight: FontWeight.medium },
  heroName: { fontSize: FontSize.xl, color: '#fff', fontWeight: FontWeight.extrabold, marginTop: 2 },
  heroActions: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  heroAction: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    borderRadius: Radius.full,
    paddingHorizontal: 9,
    paddingVertical: 7,
  },
  heroIconAction: { width: 34, alignItems: 'center', paddingHorizontal: 0 },
  heroActionText: { fontSize: FontSize.xs, color: '#fff', fontWeight: FontWeight.semibold },
  heroSub: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)', marginTop: Spacing.sm },

  searchWrap: { marginTop: Spacing.md },

  section: { paddingHorizontal: Spacing.base, paddingTop: Spacing.xl },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  sectionTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text.primary },
  seeAll: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },

  categoryGroups: { gap: Spacing.md },
  categoryGroup: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    padding: Spacing.md,
    ...Shadow.sm,
  },
  categoryGroupTitle: { fontSize: FontSize.base, color: Colors.primaryDarker, fontWeight: FontWeight.bold },
  categoryGroupSubtitle: { fontSize: FontSize.xs, color: Colors.text.secondary, marginTop: 2, marginBottom: Spacing.sm },
  categoryRow: { flexDirection: 'row', justifyContent: 'space-around', gap: Spacing.sm },
  featuredRow: { paddingRight: Spacing.base, gap: 0 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
});
