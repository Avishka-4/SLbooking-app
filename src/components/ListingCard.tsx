import React, { useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions, Animated,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Colors, Radius, FontSize, FontWeight, Shadow, Spacing } from '../lib/theme';
import { useLikedPosts } from '../context/LikedPostsContext';
import { useAuth } from '../context/AuthContext';
import type { Listing } from '../lib/types';
import { CATEGORY_LABELS } from '../lib/constants';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;
const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

interface ListingCardProps {
  listing: Listing;
  horizontal?: boolean;
  onPress?: () => void;
}

export function ListingCard({ listing, horizontal, onPress }: ListingCardProps) {
  const { user } = useAuth();
  const { isLiked, toggleLike } = useLikedPosts();
  const liked = isLiked(listing.id);
  const imageUrl = listing.images?.[0];
  const pressScale = useRef(new Animated.Value(1)).current;
  const heartScale = useRef(new Animated.Value(1)).current;

  const categoryColor = Colors.categories[listing.category] || Colors.primary;
  const categoryBg = Colors.categoryBg[listing.category] || Colors.primaryLighter;

  const handleLike = async (e: { stopPropagation?: () => void }) => {
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.spring(heartScale, {
        toValue: 1.28,
        useNativeDriver: true,
        speed: 38,
        bounciness: 8,
      }),
      Animated.spring(heartScale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 32,
        bounciness: 6,
      }),
    ]).start();
    await toggleLike(listing.id);
  };

  const animatePress = (toValue: number) => {
    Animated.spring(pressScale, {
      toValue,
      useNativeDriver: true,
      speed: 32,
      bounciness: 4,
    }).start();
  };

  const handlePress = () => {
    onPress?.();
    router.push(`/listing/${listing.id}`);
  };

  const priceLabel = listing.price == null ? 'Contact for price' : `LKR ${Number(listing.price).toLocaleString()}`;
  const priceUnit = listing.price_unit === 'per month' ? '/mo'
    : listing.price_unit === 'per day' ? '/day' : '';
  const hasRating = listing.review_count > 0 && listing.avg_rating > 0;

  const RatingLine = () => (
    <View style={styles.ratingRow} accessibilityLabel={hasRating
      ? `${listing.avg_rating.toFixed(1)} stars from ${listing.review_count} reviews`
      : 'Not rated'}>
      <Ionicons
        name={hasRating ? 'star' : 'star-outline'}
        size={12}
        color={hasRating ? '#f59e0b' : Colors.text.tertiary}
      />
      {hasRating ? (
        <>
          <Text style={styles.rating}>{listing.avg_rating.toFixed(1)}</Text>
          <Text style={styles.reviewCount}>({listing.review_count})</Text>
        </>
      ) : (
        <Text style={styles.notRated}>Not rated</Text>
      )}
    </View>
  );

  if (horizontal) {
    return (
      <AnimatedTouchableOpacity
        style={[styles.hCard, Shadow.md, { transform: [{ scale: pressScale }] }]}
        onPress={handlePress}
        onPressIn={() => animatePress(0.98)}
        onPressOut={() => animatePress(1)}
        activeOpacity={0.96}
      >
        <Image
          source={{ uri: imageUrl || 'https://via.placeholder.com/200' }}
          style={styles.hImage}
          contentFit="cover"
          transition={300}
        />
        {listing.is_featured && (
          <View style={styles.featuredBadge}>
            <Ionicons name="star" size={10} color="#f59e0b" />
            <Text style={styles.featuredText}>Featured</Text>
          </View>
        )}
        <View style={styles.hContent}>
          <View style={[styles.categoryChip, { backgroundColor: categoryBg }]}>
            <Text style={[styles.categoryText, { color: categoryColor }]}>
              {CATEGORY_LABELS[listing.category]}
            </Text>
          </View>
          <Text style={styles.hTitle} numberOfLines={2}>{listing.title}</Text>
          <View style={styles.row}>
            <Ionicons name="location-outline" size={12} color={Colors.text.tertiary} />
            <Text style={styles.district}>{listing.district}</Text>
          </View>
          <RatingLine />
          <View style={styles.hFooter}>
            <Text style={styles.hPrice}>
              {priceLabel}
              <Text style={styles.priceUnit}> {priceUnit}</Text>
            </Text>
            <TouchableOpacity onPress={handleLike} hitSlop={8} accessibilityLabel={liked ? 'Remove from favourites' : 'Add to favourites'}>
              <Animated.View style={{ transform: [{ scale: heartScale }] }}>
                <Ionicons
                  name={liked ? 'heart' : 'heart-outline'}
                  size={20}
                  color={liked ? Colors.destructive : Colors.text.tertiary}
                />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </View>
      </AnimatedTouchableOpacity>
    );
  }

  return (
    <AnimatedTouchableOpacity
      style={[styles.card, { width: CARD_WIDTH }, Shadow.sm, { transform: [{ scale: pressScale }] }]}
      onPress={handlePress}
      onPressIn={() => animatePress(0.97)}
      onPressOut={() => animatePress(1)}
      activeOpacity={0.96}
    >
      <View style={styles.imageWrap}>
        <Image
          source={{ uri: imageUrl || 'https://via.placeholder.com/200' }}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.55)']}
          style={StyleSheet.absoluteFill}
        />
        {listing.is_featured && (
          <View style={styles.featuredBadge}>
            <Ionicons name="star" size={10} color="#f59e0b" />
            <Text style={styles.featuredText}>Featured</Text>
          </View>
        )}
        <TouchableOpacity
          style={styles.likeBtn}
          onPress={handleLike}
          hitSlop={8}
          accessibilityLabel={liked ? 'Remove from favourites' : 'Add to favourites'}
        >
          <Animated.View style={{ transform: [{ scale: heartScale }] }}>
            <Ionicons
              name={liked ? 'heart' : 'heart-outline'}
              size={18}
              color={liked ? Colors.destructive : '#fff'}
            />
          </Animated.View>
        </TouchableOpacity>
        <View style={styles.priceOverlay}>
          <Text style={styles.priceOverlayText}>
            {listing.price == null ? 'Contact for price' : `LKR ${Number(listing.price).toLocaleString()}`}
            {priceUnit && <Text style={{ fontSize: 10 }}>{priceUnit}</Text>}
          </Text>
        </View>
      </View>
      <View style={styles.content}>
        <View style={[styles.categoryChip, { backgroundColor: categoryBg }]}>
          <Text style={[styles.categoryText, { color: categoryColor }]}>
            {CATEGORY_LABELS[listing.category]}
          </Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>{listing.title}</Text>
        <View style={styles.row}>
          <Ionicons name="location-outline" size={11} color={Colors.text.tertiary} />
          <Text style={styles.district} numberOfLines={1}>{listing.district}</Text>
        </View>
        <RatingLine />
      </View>
    </AnimatedTouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    minHeight: 258,
  },
  imageWrap: { position: 'relative', height: 140 },
  image: { width: '100%', height: '100%' },
  likeBtn: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20, padding: 5,
  },
  featuredBadge: {
    position: 'absolute', top: 8, left: 8,
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: Radius.full,
  },
  featuredText: { fontSize: 10, color: '#f59e0b', fontWeight: FontWeight.bold },
  priceOverlay: {
    position: 'absolute', bottom: 8, left: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: Radius.full,
  },
  priceOverlayText: { fontSize: 11, color: '#fff', fontWeight: FontWeight.bold },
  content: { padding: 10, gap: 4, height: 118 },
  categoryChip: {
    paddingHorizontal: 7, paddingVertical: 2,
    borderRadius: Radius.full, alignSelf: 'flex-start',
  },
  categoryText: { fontSize: 10, fontWeight: FontWeight.semibold },
  title: {
    fontSize: FontSize.sm,
    lineHeight: 17,
    minHeight: 34,
    fontWeight: FontWeight.semibold,
    color: Colors.text.primary,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  district: { fontSize: 11, color: Colors.text.tertiary, flex: 1 },
  rating: { fontSize: 11, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  reviewCount: { fontSize: 11, color: Colors.text.tertiary },
  notRated: { fontSize: 11, color: Colors.text.tertiary, fontWeight: FontWeight.medium },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 'auto', minHeight: 16 },

  // Horizontal card
  hCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    height: 136,
  },
  hImage: { width: 128, height: 136 },
  hContent: { flex: 1, padding: 10, gap: 3 },
  hTitle: { fontSize: FontSize.base, lineHeight: 19, minHeight: 38, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  hFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hPrice: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.primary },
  priceUnit: { fontSize: FontSize.xs, color: Colors.text.secondary, fontWeight: FontWeight.regular },
});
