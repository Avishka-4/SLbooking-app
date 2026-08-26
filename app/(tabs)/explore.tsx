import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  ScrollView, RefreshControl, ActivityIndicator, Modal,
  Animated, Dimensions, Pressable,
} from 'react-native';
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
import {
  CATEGORY_LABELS, SL_DISTRICTS, PROPERTY_TYPES,
  LAND_TYPES, LIFESTYLE_SERVICES, BUSINESS_TYPES,
} from '../../src/lib/constants';

const { height: SCREEN_H } = Dimensions.get('window');
const CATEGORY_GROUPS: Array<{ label: string; categories: ListingCategory[] }> = [
  { label: 'Services', categories: ['rental', 'lifestyle'] },
  { label: 'Market', categories: ['business', 'land'] },
];

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ category?: string; district?: string; featured?: string }>();
  const [listings, setListings] = useState<Listing[]>([]);
  const [ads, setAds] = useState<SponsoredAd[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>(params.category || '');
  const [district, setDistrict] = useState(params.district || '');
  const [filters, setFilters] = useState<FilterOptions>({});
  const [tempFilters, setTempFilters] = useState<FilterOptions>({});
  const [filterOpen, setFilterOpen] = useState(false);
  const slideAnim = useRef(new Animated.Value(SCREEN_H)).current;

  const openFilter = () => {
    setTempFilters(filters);
    setFilterOpen(true);
    Haptics.selectionAsync();
    Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true, tension: 65, friction: 11 }).start();
  };

  const closeFilter = () => {
    Animated.timing(slideAnim, { toValue: SCREEN_H, duration: 260, useNativeDriver: true }).start(() => setFilterOpen(false));
  };

  const applyFilters = () => {
    setFilters(tempFilters);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    closeFilter();
  };

  const clearFilters = () => {
    setTempFilters({});
    setFilters({});
    setDistrict('');
    closeFilter();
  };

  const buildParams = useCallback((pg = 1): FilterOptions => ({
    ...(activeCategory && { category: activeCategory as ListingCategory }),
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
      const res = await api.listings.getAll(buildParams(pg));
      setListings(append ? (prev) => [...prev, ...res.data] : res.data);
      setTotalCount(res.meta.total);
      setHasMore(pg < res.meta.pages);
      setPage(pg);
    } catch { /* silent */ } finally {
      setLoading(false); setLoadingMore(false); setRefreshing(false);
    }
  }, [buildParams]);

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

  const onRefresh = () => { setRefreshing(true); loadListings(1); };
  const loadMore = () => { if (!loadingMore && hasMore) loadListings(page + 1, true); };

  const FilterChip = ({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) => (
    <TouchableOpacity
      style={[styles.filterChip, active && styles.filterChipActive]}
      onPress={() => { Haptics.selectionAsync(); onPress(); }}
      activeOpacity={0.75}
    >
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );

  const ListHeader = () => (
    <View>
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
        <TouchableOpacity style={styles.filterIconBtn} onPress={openFilter}>
          <Ionicons name="options-outline" size={22} color={Colors.primary} />
          {Object.keys(filters).length > 0 && <View style={styles.filterBadge} />}
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catTabs}>
        <FilterChip label="All" active={!activeCategory} onPress={() => setActiveCategory('')} />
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
                onPress={() => setActiveCategory(activeCategory === category ? '' : category)}
              />
            ))}
          </React.Fragment>
        ))}
      </ScrollView>

      {(district || Object.keys(filters).length > 0) && (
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
              <Text style={styles.activeFilterText}>{String(v)}</Text>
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
            {totalCount.toLocaleString()} {totalCount === 1 ? 'listing' : 'listings'} found
          </Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Explore</Text>
        <TouchableOpacity
          onPress={() => { Haptics.selectionAsync(); router.push('/create-listing' as any); }}
          style={styles.addBtn}
        >
          <Ionicons name="add" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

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
              {item.kind === 'listing' ? <ListingCard listing={item.value} /> : <SponsoredAdCard ad={item.value} />}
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
        <Pressable style={styles.overlay} onPress={closeFilter} />
        <Animated.View style={[styles.filterSheet, { transform: [{ translateY: slideAnim }], paddingBottom: insets.bottom + 16 }]}>
          {/* Handle */}
          <View style={styles.sheetHandle} />

          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Filters</Text>
            <TouchableOpacity onPress={clearFilters}>
              <Text style={styles.clearText}>Clear all</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.sheetScroll} showsVerticalScrollIndicator={false}>
            <Text style={styles.filterLabel}>District</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', gap: 8, paddingRight: 16 }}>
                <FilterChip label="Any" active={!district} onPress={() => setDistrict('')} />
                {SL_DISTRICTS.map((d) => (
                  <FilterChip key={d} label={d} active={district === d} onPress={() => setDistrict(d)} />
                ))}
              </View>
            </ScrollView>

            {(activeCategory === 'rental' || !activeCategory) && (
              <>
                <Text style={styles.filterLabel}>Property Type</Text>
                <View style={styles.chipGrid}>
                  {PROPERTY_TYPES.map((t) => (
                    <FilterChip key={t} label={t}
                      active={tempFilters.property_type === t}
                      onPress={() => setTempFilters((p) => ({ ...p, property_type: p.property_type === t ? undefined : t }))}
                    />
                  ))}
                </View>
              </>
            )}

            {(activeCategory === 'land' || !activeCategory) && (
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

            {(activeCategory === 'lifestyle' || !activeCategory) && (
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

            {(activeCategory === 'business' || !activeCategory) && (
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
  applyRow: { paddingHorizontal: Spacing.base, paddingTop: 12 },
});
