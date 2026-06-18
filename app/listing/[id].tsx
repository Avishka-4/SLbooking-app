import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Share, Linking, Alert, TextInput, Dimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';
import { api } from '../../src/lib/api';
import { useAuth } from '../../src/context/AuthContext';
import { useLikedPosts } from '../../src/context/LikedPostsContext';
import { ImageCarousel } from '../../src/components/ImageCarousel';
import { StarRating } from '../../src/components/StarRating';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { Listing, Review } from '../../src/lib/types';
import { CATEGORY_LABELS } from '../../src/lib/constants';
import { formatDistanceToNow, format } from 'date-fns';

const { width } = Dimensions.get('window');

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { isLiked, toggleLike } = useLikedPosts();
  const insets = useSafeAreaInsets();

  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [descExpanded, setDescExpanded] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.listings.getById(id);
      setListing(data);
    } catch {
      Toast.show({ type: 'error', text1: 'Could not load listing' });
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <LoadingSpinner fullScreen />;
  if (!listing) return null;

  const liked = isLiked(listing.id);
  const images = listing.images?.map((img) => img.url) || [];
  const categoryColor = Colors.categories[listing.category];
  const priceUnit = listing.price_unit === 'per month' ? '/month'
    : listing.price_unit === 'per day' ? '/day' : '';

  const handleLike = async () => {
    if (!user) { router.push('/(auth)/login'); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await toggleLike(listing.id);
  };

  const handleContact = async () => {
    if (!user) { router.push('/(auth)/login'); return; }
    try {
      const conv = await api.conversations.create(listing.user_id, listing.id);
      router.push(`/conversation/${conv.id}`);
    } catch {
      Toast.show({ type: 'error', text1: 'Could not start conversation' });
    }
  };

  const handleShare = async () => {
    await Share.share({
      message: `Check out this listing on SLbooking: ${listing.title}\nLKR ${Number(listing.price).toLocaleString()} ${priceUnit}`,
      title: listing.title,
    });
  };

  const handleMapPress = () => {
    const query = encodeURIComponent(`${listing.address}, ${listing.district}, Sri Lanka`);
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${query}`);
  };

  const handleReportDelete = () => {
    if (!user || user.id !== listing.user_id) return;
    Alert.alert('Delete Listing', 'Are you sure? This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.listings.delete(listing.id);
            Toast.show({ type: 'success', text1: 'Listing deleted' });
            router.back();
          } catch {
            Toast.show({ type: 'error', text1: 'Could not delete' });
          }
        },
      },
    ]);
  };

  const handleSubmitReview = async () => {
    if (!user) { router.push('/(auth)/login'); return; }
    setSubmittingReview(true);
    try {
      const newReview = await api.reviews.create(listing.id, rating, comment);
      setReviews((prev) => [newReview, ...prev]);
      setShowReviewForm(false);
      setComment('');
      Toast.show({ type: 'success', text1: 'Review posted!' });
    } catch (err: any) {
      Toast.show({ type: 'error', text1: err?.response?.data?.message || 'Could not post review' });
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderSpec = (icon: keyof typeof Ionicons.glyphMap, label: string, value: string | number | boolean) => {
    if (value === undefined || value === null || value === '') return null;
    const display = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value);
    return (
      <View style={styles.specItem}>
        <View style={styles.specIcon}>
          <Ionicons name={icon} size={18} color={Colors.primary} />
        </View>
        <View>
          <Text style={styles.specLabel}>{label}</Text>
          <Text style={styles.specValue}>{display}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false} stickyHeaderIndices={[0]}>
        {/* Floating top bar */}
        <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
          <TouchableOpacity style={styles.topBarBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={Colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.topBarRight}>
            <TouchableOpacity style={styles.topBarBtn} onPress={handleShare}>
              <Ionicons name="share-outline" size={22} color={Colors.text.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.topBarBtn} onPress={handleLike}>
              <Ionicons
                name={liked ? 'heart' : 'heart-outline'}
                size={22}
                color={liked ? Colors.destructive : Colors.text.primary}
              />
            </TouchableOpacity>
            {user?.id === listing.user_id && (
              <TouchableOpacity style={styles.topBarBtn} onPress={() => router.push(`/edit-listing/${listing.id}`)}>
                <Ionicons name="create-outline" size={22} color={Colors.primary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Image Carousel */}
        <ImageCarousel images={images} height={300} />

        {/* Content */}
        <View style={styles.content}>
          {/* Title & Category */}
          <View style={styles.titleRow}>
            <View style={styles.titleLeft}>
              <Badge
                label={CATEGORY_LABELS[listing.category] || listing.category}
                variant="primary"
              />
              {listing.is_featured && (
                <Badge label="⭐ Featured" variant="warning" style={{ marginLeft: 6 }} />
              )}
              <Badge
                label={listing.status.toUpperCase()}
                variant={listing.status === 'active' ? 'success' : 'neutral'}
              />
            </View>
          </View>

          <Text style={styles.title}>{listing.title}</Text>

          {/* Price */}
          <View style={styles.priceRow}>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.priceBadge}>
              <Text style={styles.price}>LKR {Number(listing.price).toLocaleString()}</Text>
              {priceUnit && <Text style={styles.priceUnit}>{priceUnit}</Text>}
            </LinearGradient>
            <View style={styles.viewsRow}>
              <Ionicons name="eye-outline" size={14} color={Colors.text.tertiary} />
              <Text style={styles.views}>{listing.view_count} views</Text>
            </View>
          </View>

          {/* Location */}
          <TouchableOpacity style={styles.locationCard} onPress={handleMapPress}>
            <LinearGradient colors={[Colors.primaryLighter, Colors.surface]} style={styles.locationInner}>
              <Ionicons name="location" size={20} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.locationDistrict}>{listing.district}, {listing.province}</Text>
                {listing.address && <Text style={styles.locationAddress}>{listing.address}</Text>}
              </View>
              <View style={styles.mapBtn}>
                <Ionicons name="map-outline" size={16} color={Colors.primary} />
                <Text style={styles.mapBtnText}>Map</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>

          {/* Description */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Description</Text>
            <Text
              style={styles.description}
              numberOfLines={descExpanded ? undefined : 4}
            >
              {listing.description}
            </Text>
            {listing.description?.length > 200 && (
              <TouchableOpacity onPress={() => setDescExpanded((e) => !e)}>
                <Text style={styles.expandLink}>{descExpanded ? 'Show less' : 'Read more'}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Category-specific specs */}
          {listing.rental && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Property Details</Text>
              <View style={styles.specsGrid}>
                {renderSpec('business-outline', 'Type', listing.rental.property_type)}
                {renderSpec('bed-outline', 'Bedrooms', listing.rental.bedrooms)}
                {renderSpec('water-outline', 'Bathrooms', listing.rental.bathrooms)}
                {renderSpec('resize-outline', 'Area', `${listing.rental.area_sqft} sqft`)}
                {renderSpec('checkmark-circle-outline', 'Furnished', listing.rental.furnished)}
                {renderSpec('car-outline', 'Parking', listing.rental.parking)}
              </View>
            </View>
          )}

          {listing.vehicle && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Vehicle Details</Text>
              <View style={styles.specsGrid}>
                {renderSpec('car-outline', 'Type', listing.vehicle.vehicle_type)}
                {renderSpec('business-outline', 'Make', listing.vehicle.make)}
                {renderSpec('bookmark-outline', 'Model', listing.vehicle.model)}
                {renderSpec('calendar-outline', 'Year', listing.vehicle.year)}
                {renderSpec('speedometer-outline', 'Mileage', `${listing.vehicle.mileage_km?.toLocaleString()} km`)}
                {renderSpec('flame-outline', 'Fuel', listing.vehicle.fuel_type)}
                {renderSpec('cog-outline', 'Transmission', listing.vehicle.transmission)}
                {renderSpec('star-outline', 'Condition', listing.vehicle.condition)}
              </View>
            </View>
          )}

          {listing.land && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Land Details</Text>
              <View style={styles.specsGrid}>
                {renderSpec('layers-outline', 'Type', listing.land.land_type)}
                {renderSpec('resize-outline', 'Area', `${listing.land.area_perches} perches`)}
                {renderSpec('car-outline', 'Road Access', listing.land.road_access)}
                {renderSpec('document-outline', 'Deed Type', listing.land.deed_type)}
              </View>
            </View>
          )}

          {listing.business && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Business Details</Text>
              <View style={styles.specsGrid}>
                {renderSpec('business-outline', 'Type', listing.business.business_type)}
                {renderSpec('library-outline', 'Industry', listing.business.industry)}
                {renderSpec('people-outline', 'Employees', listing.business.employees)}
                {renderSpec('calendar-outline', 'Established', listing.business.established_year)}
              </View>
            </View>
          )}

          {listing.tutoring && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Tutoring Details</Text>
              <View style={styles.specsGrid}>
                {renderSpec('book-outline', 'Subject', listing.tutoring.subject)}
                {renderSpec('school-outline', 'Level', listing.tutoring.level)}
                {renderSpec('desktop-outline', 'Mode', listing.tutoring.mode)}
                {renderSpec('language-outline', 'Languages', listing.tutoring.languages?.join(', '))}
              </View>
            </View>
          )}

          {/* Owner Card */}
          {listing.owner && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Posted by</Text>
              <View style={styles.ownerRow}>
                <Image
                  source={{ uri: listing.owner.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(listing.owner.name)}&background=10b981&color=fff` }}
                  style={styles.ownerAvatar}
                  contentFit="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.ownerName}>{listing.owner.name}</Text>
                  <Text style={styles.ownerJoined}>
                    Member since {format(new Date(listing.owner.joined_date), 'MMM yyyy')}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.msgOwnerBtn}
                  onPress={handleContact}
                >
                  <Ionicons name="chatbubble-outline" size={16} color={Colors.primary} />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Reviews Section */}
          <View style={styles.card}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.cardTitle}>
                Reviews {listing.review_count ? `(${listing.review_count})` : ''}
              </Text>
              {user && user.id !== listing.user_id && (
                <TouchableOpacity onPress={() => setShowReviewForm((s) => !s)}>
                  <Text style={styles.addReviewLink}>
                    {showReviewForm ? 'Cancel' : '+ Write review'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {listing.avg_rating ? (
              <View style={styles.ratingOverview}>
                <Text style={styles.bigRating}>{listing.avg_rating.toFixed(1)}</Text>
                <StarRating rating={listing.avg_rating} size={20} />
                <Text style={styles.ratingCount}>{listing.review_count} reviews</Text>
              </View>
            ) : null}

            {showReviewForm && (
              <View style={styles.reviewForm}>
                <Text style={styles.reviewFormLabel}>Your rating</Text>
                <StarRating rating={rating} size={32} interactive onRate={setRating} />
                <TextInput
                  style={styles.reviewInput}
                  value={comment}
                  onChangeText={setComment}
                  placeholder="Share your experience..."
                  placeholderTextColor={Colors.text.tertiary}
                  multiline
                  numberOfLines={4}
                />
                <Button
                  title="Post Review"
                  onPress={handleSubmitReview}
                  loading={submittingReview}
                  fullWidth
                />
              </View>
            )}

            {reviews.map((review) => (
              <View key={review.id} style={styles.reviewItem}>
                <View style={styles.reviewHeader}>
                  <Image
                    source={{ uri: review.reviewer_avatar || 'https://via.placeholder.com/36' }}
                    style={styles.reviewAvatar}
                    contentFit="cover"
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewName}>{review.reviewer_name}</Text>
                    <StarRating rating={review.rating} size={13} />
                  </View>
                  <Text style={styles.reviewDate}>
                    {formatDistanceToNow(new Date(review.created_at), { addSuffix: true })}
                  </Text>
                </View>
                {review.comment && <Text style={styles.reviewComment}>{review.comment}</Text>}
              </View>
            ))}

            {reviews.length === 0 && !showReviewForm && (
              <Text style={styles.noReviews}>No reviews yet. Be the first!</Text>
            )}
          </View>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View style={[styles.bottomActions, { paddingBottom: insets.bottom + 8 }]}>
        {user?.id !== listing.user_id ? (
          <>
            <TouchableOpacity style={styles.likeActionBtn} onPress={handleLike}>
              <Ionicons
                name={liked ? 'heart' : 'heart-outline'}
                size={22}
                color={liked ? Colors.destructive : Colors.text.secondary}
              />
            </TouchableOpacity>
            <Button
              title="Contact Owner"
              onPress={handleContact}
              icon={<Ionicons name="chatbubble-outline" size={18} color="#fff" />}
              style={styles.contactBtn}
              fullWidth
            />
          </>
        ) : (
          <View style={{ flexDirection: 'row', gap: 12, flex: 1 }}>
            <Button
              title="Edit Listing"
              onPress={() => router.push(`/edit-listing/${listing.id}`)}
              variant="outline"
              style={{ flex: 1 }}
              icon={<Ionicons name="create-outline" size={16} color={Colors.primary} />}
            />
            <Button
              title="Delete"
              onPress={handleReportDelete}
              variant="destructive"
              style={{ flex: 0.5 }}
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    backgroundColor: 'rgba(248,250,252,0.9)',
  },
  topBarRight: { flexDirection: 'row', gap: 4 },
  topBarBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center', justifyContent: 'center',
    ...Shadow.sm,
  },
  content: { padding: Spacing.base, gap: Spacing.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  titleLeft: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold, color: Colors.text.primary, lineHeight: 30 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  priceBadge: { borderRadius: Radius.md, paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  price: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: '#fff' },
  priceUnit: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)' },
  viewsRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  views: { fontSize: FontSize.sm, color: Colors.text.tertiary },

  locationCard: { borderRadius: Radius.lg, overflow: 'hidden' },
  locationInner: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 14, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  locationDistrict: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  locationAddress: { fontSize: FontSize.sm, color: Colors.text.secondary, marginTop: 2 },
  mapBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md, paddingHorizontal: 10, paddingVertical: 6,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  mapBtnText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: Spacing.base,
    ...Shadow.sm, gap: Spacing.sm,
  },
  cardTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.text.primary },
  description: { fontSize: FontSize.base, color: Colors.text.secondary, lineHeight: 24 },
  expandLink: { color: Colors.primary, fontWeight: FontWeight.semibold, fontSize: FontSize.sm, marginTop: 4 },

  specsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  specItem: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.background,
    borderRadius: Radius.md, padding: 10,
    width: (width - Spacing.base * 2 - Spacing.base * 2 - 12) / 2,
  },
  specIcon: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.primaryLighter,
    alignItems: 'center', justifyContent: 'center',
  },
  specLabel: { fontSize: 10, color: Colors.text.tertiary, fontWeight: FontWeight.medium },
  specValue: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.text.primary, marginTop: 1 },

  ownerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ownerAvatar: { width: 52, height: 52, borderRadius: 26 },
  ownerName: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  ownerJoined: { fontSize: FontSize.xs, color: Colors.text.tertiary, marginTop: 2 },
  msgOwnerBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.primaryLighter,
    alignItems: 'center', justifyContent: 'center',
  },

  reviewsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  addReviewLink: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
  ratingOverview: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bigRating: { fontSize: FontSize['3xl'], fontWeight: FontWeight.extrabold, color: Colors.text.primary },
  ratingCount: { fontSize: FontSize.sm, color: Colors.text.tertiary },

  reviewForm: { gap: Spacing.md, backgroundColor: Colors.background, borderRadius: Radius.md, padding: 14 },
  reviewFormLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  reviewInput: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: Radius.md,
    padding: 12, fontSize: FontSize.base, color: Colors.text.primary,
    minHeight: 100, textAlignVertical: 'top',
    backgroundColor: Colors.surface,
  },

  reviewItem: { gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.border },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reviewAvatar: { width: 38, height: 38, borderRadius: 19 },
  reviewName: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  reviewDate: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  reviewComment: { fontSize: FontSize.sm, color: Colors.text.secondary, lineHeight: 20 },
  noReviews: { fontSize: FontSize.sm, color: Colors.text.tertiary, textAlign: 'center', paddingVertical: Spacing.md },

  bottomActions: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: Spacing.base, paddingTop: 12,
    backgroundColor: Colors.surface,
    borderTopWidth: 1, borderTopColor: Colors.border,
    ...Shadow.md,
  },
  likeActionBtn: {
    width: 52, height: 52, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  contactBtn: { flex: 1 },
});
