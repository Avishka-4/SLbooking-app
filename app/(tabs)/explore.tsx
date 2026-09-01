import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ScrollView, RefreshControl, ActivityIndicator, Modal,
  Animated, Dimensions, Pressable, Easing, TextInput,
} from 'react-native';
import type { PressableProps, StyleProp, ViewStyle } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { api } from '../../src/lib/mobileApi';
import { ListingCard } from '../../src/components/ListingCard';
import { SearchBar } from '../../src/components/SearchBar';
import { EmptyState } from '../../src/components/EmptyState';
import { SkeletonCard } from '../../src/components/ui/LoadingSpinner';
import { Button } from '../../src/components/ui/Button';
import { SponsoredAdCard } from '../../src/components/SponsoredAdCard';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { Listing, ListingCategory, FilterOptions, SponsoredAd } from '../../src/lib/types';
import { isSupportedCategory } from '../../src/lib/config';
import {
  CATEGORY_LABELS, SL_DISTRICTS, REPAIR_SERVICE_TYPES, getRepairServiceLabel,
  LAND_TYPES, LIFESTYLE_SERVICES, BUSINESS_TYPES,
} from '../../src/lib/constants';

const { height: SCREEN_H } = Dimensions.get('window');
const CATEGORY_GROUPS: Array<{ label: string; categories: ListingCategory[] }> = [
  { label: 'Services', categories: ['repair', 'lifestyle'] },
  { label: 'Market', categories: ['business', 'land'] },
];
const RATING_FILTERS = [5, 4, 3, 2, 1] as const;
const CLIENT_FILTER_KEYS: Array<keyof FilterOptions> = [
  'min_rating', 'service_type', 'land_type', 'business_type', 'min_price', 'max_price', 'tag',
];
const CATEGORY_FILTER_KEYS: Array<keyof FilterOptions> = [
  'service_type', 'land_type', 'business_type', 'min_price', 'max_price', 'tag',
];

function hasFilterValue(value: unknown): boolean {
  return value !== undefined && value !== null && value !== '';
}

function hasClientFilters(filters: FilterOptions): boolean {
  return CLIENT_FILTER_KEYS.some((key) => hasFilterValue(filters[key]));
}

function matchesClientFilters(listing: Listing, filters: FilterOptions): boolean {
  if (filters.min_rating && (listing.review_count === 0 || listing.avg_rating < filters.min_rating)) return false;

  if (filters.service_type) {
    const serviceType = listing.category === 'repair'
      ? listing.repair?.service_type
      : listing.category === 'lifestyle'
        ? listing.lifestyle?.service_type
        : undefined;
    if (serviceType !== filters.service_type) return false;
  }
  if (filters.land_type && listing.land?.land_type !== filters.land_type) return false;
  if (filters.business_type && listing.business?.business_type !== filters.business_type) return false;

  const price = Number(listing.price ?? 0);
  if (filters.min_price !== undefined && price < filters.min_price) return false;
  if (filters.max_price !== undefined && filters.max_price > 0 && price > filters.max_price) return false;

  const tag = filters.tag?.trim().toLowerCase();
  if (tag) {
    const searchable = [listing.title, listing.description, listing.repair?.tagline]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    if (!searchable.includes(tag)) return false;
  }

  return true;
}

function formatFilterValue(key: string, value: unknown): string {
  if (key === 'min_rating') return `${String(value)}+ stars`;
  if (key === 'service_type') return getRepairServiceLabel(String(value));
  if (key === 'min_price') return `From LKR ${Number(value).toLocaleString()}`;
  if (key === 'max_price') return `Up to LKR ${Number(value).toLocaleString()}`;
  if (key === 'tag') return `Keyword: ${String(value)}`;
  return String(value);
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type MotionPressableProps = Omit<PressableProps, 'style'> & {
  children: React.ReactNode;
  pressedScale?: number;
  style?: StyleProp<ViewStyle>;
};

function MotionPressable({
  children,
  pressedScale = 0.96,
  style,
  onPressIn,
  onPressOut,
  ...props
}: MotionPressableProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (value: number) => {
    Animated.spring(scale, {
      toValue: value,
      useNativeDriver: true,
      speed: 28,
      bounciness: 5,
    }).start();
  };

  return (
    <AnimatedPressable
      {...props}
      onPressIn={(event) => {
        animateTo(pressedScale);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animateTo(1);
        onPressOut?.(event);
      }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

function AnimatedFeedItem({ children, index }: { children: React.ReactNode; index: number }) {
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(entrance, {
      toValue: 1,
      duration: 320,
      delay: index < 8 ? index * 38 : 0,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [entrance, index]);

  return (
    <Animated.View
      style={{
        opacity: entrance,
        transform: [
          { translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) },
          { scale: entrance.interpolate({ inputRange: [0, 1], outputRange: [0.98, 1] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ category?: string; district?: string; featured?: string }>();
  const routeCategory = isSupportedCategory(params.category) ? params.category : '';
  const [listings, setListings] = useState<Listing[]>([]);
  const [ads, setAds] = useState<SponsoredAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<ListingCategory | ''>(routeCategory);
  const [district, setDistrict] = useState(params.district || '');
  const [filters, setFilters] = useState<FilterOptions>({});
  const [tempFilters, setTempFilters] = useState<FilterOptions>({});
  const [filterOpen, setFilterOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(SCREEN_H)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;
  const headerEntrance = useRef(new Animated.Value(0)).current;
  const contentEntrance = useRef(new Animated.Value(0)).current;
  const activeFilterCount = Object.values(filters).filter((value) => (
    hasFilterValue(value)
  )).length;

  useEffect(() => {
    setActiveCategory(isSupportedCategory(params.category) ? params.category : '');
  }, [params.category]);

  useEffect(() => {
    const animation = Animated.stagger(80, [
      Animated.timing(headerEntrance, {
        toValue: 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(contentEntrance, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [contentEntrance, headerEntrance]);

  const openFilter = () => {
    setTempFilters(filters);
    slideAnim.setValue(SCREEN_H);
    overlayAnim.setValue(0);
    setFilterOpen(true);
    Haptics.selectionAsync();
    requestAnimationFrame(() => {
      Animated.parallel([
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
      ]).start();
    });
  };

  const closeFilter = () => {
    Animated.parallel([
      Animated.timing(overlayAnim, { toValue: 0, duration: 190, useNativeDriver: true }),
      Animated.timing(slideAnim, {
        toValue: SCREEN_H,
        duration: 260,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) setFilterOpen(false);
    });
  };

  const applyFilters = () => {
    const nextFilters = { ...tempFilters };
    const keyword = nextFilters.tag?.trim();
    if (keyword) nextFilters.tag = keyword;
    else delete nextFilters.tag;
    setTempFilters(nextFilters);
    setFilters(nextFilters);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    closeFilter();
  };

  const clearFilters = () => {
    setTempFilters({});
    setFilters({});
    setDistrict('');
    closeFilter();
  };

  const selectCategory = (category: ListingCategory | '') => {
    const nextCategory = activeCategory === category ? '' : category;
    const clearCategoryFilters = (current: FilterOptions) => {
      const next = { ...current };
      CATEGORY_FILTER_KEYS.forEach((key) => delete next[key]);
      return next;
    };
    setActiveCategory(nextCategory);
    setFilters(clearCategoryFilters);
    setTempFilters(clearCategoryFilters);
  };

  const updateTempPrice = (key: 'min_price' | 'max_price', rawValue: string) => {
    const normalized = rawValue.replace(/\D/g, '');
    setTempFilters((current) => {
      const next = { ...current };
      if (!normalized) delete next[key];
      else {
        const value = Number(normalized);
        if (Number.isFinite(value)) next[key] = value;
      }
      return next;
    });
  };

  const buildParams = useCallback((pg = 1): FilterOptions => ({
    ...(activeCategory && { category: activeCategory }),
    ...(district && { district }),
    ...(search && { q: search }),
    ...(params.featured === 'true' && { featured: true }),
    ...filters,
    page: pg,
    limit: 20,
  }), [activeCategory, district, search, filters, params.featured]);

  const loadListings = useCallback(async (pg = 1, append = false) => {
    if (pg === 1) setLoading(true); else setLoadingMore(true);
    try {
      const clientFiltering = hasClientFilters(filters);
      const shouldScanPages = clientFiltering || !activeCategory;
      let serverPage = pg;
      let serverPages = pg;
      let serverTotal = 0;
      const matches: Listing[] = [];

      // The public website API only filters common listing fields. Scan pages
      // locally for category-specific Repair/Lifestyle/Market filters (and
      // skip legacy Rental rows in the unscoped "All" feed).
      do {
        const requestFilters = { ...buildParams(serverPage) };
        CLIENT_FILTER_KEYS.forEach((key) => delete requestFilters[key]);
        if (shouldScanPages) requestFilters.limit = 50;
        const response = await api.listings.getAll(requestFilters);
        serverPages = response.meta.pages;
        serverTotal = response.meta.total;
        matches.push(...response.data.filter((listing) => matchesClientFilters(listing, filters)));
        serverPage += 1;
      } while (shouldScanPages && matches.length < 20 && serverPage <= serverPages);

      const lastScannedPage = serverPage - 1;
      setListings((previous) => {
        const combined = append ? [...previous, ...matches] : matches;
        return combined.filter((listing, index, values) => (
          values.findIndex((candidate) => candidate.id === listing.id) === index
        ));
      });
      setTotalCount(serverTotal);
      setHasMore(lastScannedPage < serverPages);
      setPage(lastScannedPage);
    } catch { /* silent */ } finally {
      setLoading(false); setLoadingMore(false); setRefreshing(false);
    }
  }, [activeCategory, buildParams, filters]);

  useEffect(() => { loadListings(1); }, [activeCategory, district, search, filters]);
  useEffect(() => { api.ads.getAll().then(setAds).catch(() => setAds([])); }, []);

  const feedItems = React.useMemo(() => {
    const result: Array<{ kind: 'listing'; value: Listing } | { kind: 'ad'; value: SponsoredAd }> = [];
    listings.forEach((listing, index) => {
      result.push({ kind: 'listing', value: listing });
      if ((index + 1) % 5 === 0 && ads.length) result.push({ kind: 'ad', value: ads[Math.floor(index / 5) % ads.length] });
    });
    return result;
  }, [listings, ads]);

  const onRefresh = () => {
    Haptics.selectionAsync();
    setRefreshing(true);
    loadListings(1);
  };
  const loadMore = () => { if (!loadingMore && hasMore) loadListings(page + 1, true); };

  const FilterChip = ({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) => (
    <MotionPressable
      style={[styles.filterChip, active && styles.filterChipActive]}
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      pressedScale={0.94}
    >
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{label}</Text>
    </MotionPressable>
  );

  const ListHeader = () => (
    <Animated.View
      style={{
        opacity: contentEntrance,
        transform: [{
          translateY: contentEntrance.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }),
        }],
      }}
    >
      <View style={styles.searchArea}>
        <View style={{ flex: 1 }}>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            onSubmit={(q) => setSearch(q)}
            showSuggestions
            placeholder="Search any listing..."
            autoFocus={false}
          />
        </View>
        <MotionPressable
          style={styles.filterIconBtn}
          onPress={openFilter}
          accessibilityRole="button"
          accessibilityLabel="Open listing filters"
        >
          <Ionicons name="options-outline" size={22} color={Colors.primary} />
          {activeFilterCount > 0 && <View style={styles.filterBadge} />}
        </MotionPressable>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catTabs}>
        <FilterChip label="All" active={!activeCategory} onPress={() => selectCategory('')} />
        {CATEGORY_GROUPS.map((group) => (
          <React.Fragment key={group.label}>
            <View style={styles.categoryFamily}>
              <Text style={styles.categoryFamilyText}>{group.label}</Text>
            </View>
            {group.categories.map((category) => (
              <FilterChip
                key={category}
                label={CATEGORY_LABELS[category] || category}
                active={activeCategory === category}
                onPress={() => selectCategory(category)}
              />
            ))}
          </React.Fragment>
        ))}
      </ScrollView>

      {(district || activeFilterCount > 0) && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.activeFilters}>
          {district && (
            <View style={styles.activeFilterChip}>
              <Ionicons name="location-outline" size={12} color={Colors.primary} />
              <Text style={styles.activeFilterText}>{district}</Text>
              <TouchableOpacity onPress={() => setDistrict('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close" size={12} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          )}
          {Object.entries(filters).map(([k, v]) => v !== undefined && (
            <View key={k} style={styles.activeFilterChip}>
              <Text style={styles.activeFilterText}>
                {formatFilterValue(k, v)}
              </Text>
              <TouchableOpacity
                onPress={() => setFilters((prev) => { const n = { ...prev }; delete n[k as keyof FilterOptions]; return n; })}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close" size={12} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {!loading && (
        <View style={styles.resultsRow}>
          <Text style={styles.resultsCount}>
            {hasClientFilters(filters)
              ? `${listings.length.toLocaleString()}${hasMore ? '+' : ''} matching ${listings.length === 1 ? 'listing' : 'listings'}`
              : !activeCategory
                ? `${listings.length.toLocaleString()}${hasMore ? '+' : ''} visible ${listings.length === 1 ? 'listing' : 'listings'}`
                : `${totalCount.toLocaleString()} ${totalCount === 1 ? 'listing' : 'listings'} found`}
          </Text>
        </View>
      )}
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            opacity: headerEntrance,
            transform: [{
              translateY: headerEntrance.interpolate({ inputRange: [0, 1], outputRange: [-10, 0] }),
            }],
          },
        ]}
      >
        <Text style={styles.headerTitle}>Explore</Text>
        <MotionPressable
          onPress={() => { Haptics.selectionAsync(); router.push('/create-listing' as any); }}
          style={styles.addBtn}
          accessibilityRole="button"
          accessibilityLabel="Create a listing"
          pressedScale={0.9}
        >
          <Ionicons name="add" size={20} color="#fff" />
        </MotionPressable>
      </Animated.View>

      {loading ? (
        <View>
          <ListHeader />
          <View style={styles.grid}>
            {[1, 2, 3, 4].map((i) => <View key={i} style={styles.col}><SkeletonCard /></View>)}
          </View>
        </View>
      ) : (
        <FlatList
          data={feedItems}
          numColumns={2}
          keyExtractor={(item, index) => `${item.kind}-${item.value.id}-${index}`}
          renderItem={({ item, index }) => (
            <View style={[styles.col, index % 2 === 0 ? { paddingRight: 6 } : { paddingLeft: 6 }]}>
              <AnimatedFeedItem index={index}>
                {item.kind === 'listing' ? <ListingCard listing={item.value} /> : <SponsoredAdCard ad={item.value} />}
              </AnimatedFeedItem>
            </View>
          )}
          ListHeaderComponent={<ListHeader />}
          ListEmptyComponent={
            <EmptyState
              icon="search-outline"
              title="No listings found"
              description="Try adjusting your search or filters"
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          }
          ListFooterComponent={loadingMore ? <ActivityIndicator color={Colors.primary} style={{ padding: 20 }} /> : null}
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Filter Modal */}
      <Modal visible={filterOpen} transparent animationType="none" onRequestClose={closeFilter}>
        <Animated.View style={[styles.overlay, { opacity: overlayAnim }]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={closeFilter} accessibilityLabel="Close filters" />
        </Animated.View>
        <Animated.View style={[styles.filterSheet, { transform: [{ translateY: slideAnim }], paddingBottom: insets.bottom + 16 }]}>
          {/* Handle */}
          <View style={styles.sheetHandle} />

          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Filters</Text>
            <TouchableOpacity onPress={clearFilters}>
              <Text style={styles.clearText}>Clear all</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.sheetScroll} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <Text style={styles.filterLabel}>District</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', gap: 8, paddingRight: 16 }}>
                <FilterChip label="Any" active={!district} onPress={() => setDistrict('')} />
                {SL_DISTRICTS.map((d) => (
                  <FilterChip key={d} label={d} active={district === d} onPress={() => setDistrict(d)} />
                ))}
              </View>
            </ScrollView>

            <Text style={styles.filterLabel}>Minimum Rating</Text>
            <View style={styles.chipGrid}>
              <FilterChip
                label="Any rating"
                active={!tempFilters.min_rating}
                onPress={() => setTempFilters((current) => {
                  const next = { ...current };
                  delete next.min_rating;
                  return next;
                })}
              />
              {RATING_FILTERS.map((rating) => (
                <FilterChip
                  key={rating}
                  label={rating === 5 ? '5 stars' : `${rating}+ stars`}
                  active={tempFilters.min_rating === rating}
                  onPress={() => setTempFilters((current) => {
                    const next = { ...current };
                    if (current.min_rating === rating) delete next.min_rating;
                    else next.min_rating = rating;
                    return next;
                  })}
                />
              ))}
            </View>

            {activeCategory === 'repair' && (
              <>
                <Text style={styles.filterLabel}>Type of Repair Service</Text>
                <View style={styles.chipGrid}>
                  {REPAIR_SERVICE_TYPES.map((service) => (
                    <FilterChip key={service.value} label={service.label}
                      active={tempFilters.service_type === service.value}
                      onPress={() => setTempFilters((current) => ({
                        ...current,
                        service_type: current.service_type === service.value ? undefined : service.value,
                      }))}
                    />
                  ))}
                </View>

                <Text style={styles.filterLabel}>Search by Keyword</Text>
                <TextInput
                  style={styles.filterInput}
                  value={tempFilters.tag || ''}
                  onChangeText={(tag) => setTempFilters((current) => ({ ...current, tag: tag || undefined }))}
                  placeholder="e.g., fast, 24-hour, certified..."
                  placeholderTextColor={Colors.text.tertiary}
                  returnKeyType="done"
                />

                <Text style={styles.filterLabel}>Price Range (LKR)</Text>
                <View style={styles.priceRange}>
                  <TextInput
                    style={[styles.filterInput, styles.priceInput]}
                    value={tempFilters.min_price === undefined ? '' : String(tempFilters.min_price)}
                    onChangeText={(value) => updateTempPrice('min_price', value)}
                    placeholder="Min"
                    placeholderTextColor={Colors.text.tertiary}
                    keyboardType="numeric"
                  />
                  <Text style={styles.priceSeparator}>to</Text>
                  <TextInput
                    style={[styles.filterInput, styles.priceInput]}
                    value={tempFilters.max_price === undefined ? '' : String(tempFilters.max_price)}
                    onChangeText={(value) => updateTempPrice('max_price', value)}
                    placeholder="Max"
                    placeholderTextColor={Colors.text.tertiary}
                    keyboardType="numeric"
                  />
                </View>
              </>
            )}

            {activeCategory === 'land' && (
              <>
                <Text style={styles.filterLabel}>Land Type</Text>
                <View style={styles.chipGrid}>
                  {LAND_TYPES.map((t) => (
                    <FilterChip key={t} label={t}
                      active={tempFilters.land_type === t}
                      onPress={() => setTempFilters((p) => ({ ...p, land_type: p.land_type === t ? undefined : t }))}
                    />
                  ))}
                </View>
              </>
            )}

            {activeCategory === 'lifestyle' && (
              <>
                <Text style={styles.filterLabel}>Service Type</Text>
                <View style={styles.chipGrid}>
                  {LIFESTYLE_SERVICES.map((t) => (
                    <FilterChip key={t} label={t}
                      active={tempFilters.service_type === t}
                      onPress={() => setTempFilters((p) => ({ ...p, service_type: p.service_type === t ? undefined : t }))}
                    />
                  ))}
                </View>
              </>
            )}

            {activeCategory === 'business' && (
              <>
                <Text style={styles.filterLabel}>Business Type</Text>
                <View style={styles.chipGrid}>
                  {BUSINESS_TYPES.map((type) => (
                    <FilterChip key={type} label={type}
                      active={tempFilters.business_type === type}
                      onPress={() => setTempFilters((p) => ({ ...p, business_type: p.business_type === type ? undefined : type }))}
                    />
                  ))}
                </View>
              </>
            )}

            <View style={{ height: 16 }} />
          </ScrollView>

          <View style={styles.applyRow}>
            <Button title="Apply Filters" onPress={applyFilters} fullWidth />
          </View>
        </Animated.View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
  },
  headerTitle: { fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold, color: Colors.text.primary },
  addBtn: {
    width: 36, height: 36, borderRadius: 12,
    backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center',
  },
  searchArea: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.base, gap: 10, paddingBottom: Spacing.sm,
  },
  filterIconBtn: {
    width: 48, height: 48, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  filterBadge: {
    position: 'absolute', top: 6, right: 6,
    width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.destructive,
  },
  catTabs: { paddingHorizontal: Spacing.base, gap: 8, paddingBottom: Spacing.sm },
  categoryFamily: {
    alignSelf: 'center',
    paddingHorizontal: 4,
  },
  categoryFamilyText: {
    fontSize: 10,
    color: Colors.primary,
    fontWeight: FontWeight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: Radius.full, borderWidth: 1.5,
    borderColor: Colors.border, backgroundColor: Colors.surface,
  },
  filterChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterChipText: { fontSize: FontSize.sm, color: Colors.text.secondary, fontWeight: FontWeight.medium },
  filterChipTextActive: { color: '#fff' },
  activeFilters: { paddingHorizontal: Spacing.base, gap: 8, marginBottom: Spacing.sm },
  activeFilterChip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.primaryLighter, borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  activeFilterText: { fontSize: FontSize.xs, color: Colors.primaryDarker, fontWeight: FontWeight.medium },
  resultsRow: { paddingHorizontal: Spacing.base, paddingBottom: Spacing.sm },
  resultsCount: { fontSize: FontSize.sm, color: Colors.text.secondary },
  listContent: { paddingBottom: 80 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: Spacing.base, gap: 12 },
  col: { flex: 1, paddingHorizontal: Spacing.base / 2 - 6 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  filterSheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: SCREEN_H * 0.88,
    ...Shadow.lg,
  },
  sheetHandle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: Colors.border, alignSelf: 'center', marginTop: 12, marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  sheetTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text.primary },
  clearText: { fontSize: FontSize.sm, color: Colors.destructive, fontWeight: FontWeight.semibold },
  sheetScroll: { paddingHorizontal: Spacing.base, maxHeight: SCREEN_H * 0.55 },
  filterLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, color: Colors.text.primary, marginBottom: 8, marginTop: 12 },
  chipGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  filterInput: {
    minHeight: 46, paddingHorizontal: 13, paddingVertical: 10,
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md,
    backgroundColor: Colors.surface, color: Colors.text.primary, fontSize: FontSize.sm,
  },
  priceRange: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  priceInput: { flex: 1 },
  priceSeparator: { color: Colors.text.tertiary, fontSize: FontSize.sm },
  applyRow: { paddingHorizontal: Spacing.base, paddingTop: 12 },
});
