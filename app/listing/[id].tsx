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
import { api } from '../../src/lib/mobileApi';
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
import { googleMapsSearchUrl } from '../../src/lib/config';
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
      setReviews(data.reviews || []);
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
  const images = listing.images || [];
  const priceUnit = listing.price_unit === 'per month' ? '/month'
    : listing.price_unit === 'per day' ? '/day' : '';

  const handleLike = async () => {
    if (!user) { router.push('/(auth)/login'); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await toggleLike(listing.id);
  };

  const handleContact = async () => {
    const phoneOnly = listing.created_by_admin && !listing.user_id;
    if (phoneOnly) {
      const phone = listing.host_phone || listing.contact_phone;
      if (phone) await Linking.openURL(`tel:${phone.replace(/\s+/g, '')}`);
      return;
    }
    if (!user) { router.push('/(auth)/login'); return; }
    if (!listing.user_id) return;
    try {
      const conv = await api.conversations.create(listing.user_id, listing.id);
      router.push(`/conversation/${conv.id}`);
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Could not start conversation', text2: error?.message });
    }
  };

  const handleShare = async () => {
    await Share.share({
      message: `Check out this listing on SLbooking: ${listing.title}\nLKR ${Number(listing.price).toLocaleString()} ${priceUnit}`,
      title: listing.title,
    });
  };

  const handleMapPress = () => {
    Linking.openURL(googleMapsSearchUrl(listing.address, listing.district));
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
      Toast.show({ type: 'error', text1: 'Could not post review', text2: err?.message });
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      await api.reviews.delete(reviewId);
      setReviews((current) => current.filter((review) => review.id !== reviewId));
      Toast.show({ type: 'success', text1: 'Review deleted' });
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Could not delete review', text2: error?.message });
    }
  };

  const renderSpec = (icon: keyof typeof Ionicons.glyphMap, label: string, value?: string | number | boolean | null) => {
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

          {!!listing.expires_at && (
            <View style={styles.expiryRow}>
              <Ionicons name="time-outline" size={17} color={listing.status === 'expired' ? Colors.destructive : Colors.primary} />
              <Text style={styles.expiryText}>{listing.status === 'expired' ? 'Expired' : 'Active until'} {format(new Date(listing.expires_at), 'MMM d, yyyy')}</Text>
            </View>
          )}

          {/* Description */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Description</Text>
            <Text
              style={styles.description}
              numberOfLines={descExpanded ? undefined : 4}
            >
              {listing.description}
            </Text>
            {(listing.description?.length || 0) > 200 && (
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

          {listing.land && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Land Details</Text>
              <View style={styles.specsGrid}>
                {renderSpec('layers-outline', 'Type', listing.land.land_type)}
                {renderSpec(
                  'resize-outline',
                  'Area',
                  listing.land.area_perches == null
                    ? null
                    : `${listing.land.area_perches} perches (${(Number(listing.land.area_perches) / 160).toFixed(3).replace(/\.?0+$/, '')} acres)`,
                )}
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

          {listing.lifestyle && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Service Details</Text>
              <View style={styles.specsGrid}>
                {renderSpec('sparkles-outline', 'Service Type', listing.lifestyle.service_type)}
                {renderSpec('time-outline', 'Availability', typeof listing.lifestyle.availability === 'string' ? listing.lifestyle.availability : undefined)}
              </View>
            </View>
          )}

          {/* Host Card */}
          {(listing.host_name || listing.host_phone) && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Host details</Text>
              <TouchableOpacity style={styles.ownerRow} disabled={!listing.user_id} onPress={() => listing.user_id && router.push(`/user/${listing.user_id}` as any)} activeOpacity={listing.user_id ? 0.75 : 1}>
                <Image
                  source={{ uri: listing.host_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(listing.host_name || 'SLbooking Host')}&background=1F7A5A&color=fff` }}
                  style={styles.ownerAvatar}
                  contentFit="cover"
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.ownerName}>{listing.host_name || 'SLbooking Host'}</Text>
                  {!!listing.host_phone && <Text style={styles.ownerJoined}>{listing.host_phone}</Text>}
                </View>
                {!!listing.user_id && <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />}
              </TouchableOpacity>
              <View style={styles.contactRow}>
                {!!(listing.host_phone || listing.contact_phone) && <TouchableOpacity style={styles.contactPill} onPress={() => Linking.openURL(`tel:${(listing.host_phone || listing.contact_phone || '').replace(/\s+/g, '')}`)}><Ionicons name="call-outline" size={17} color={Colors.primary} /><Text style={styles.contactPillText}>Call</Text></TouchableOpacity>}
                {!!listing.host_email && <TouchableOpacity style={styles.contactPill} onPress={() => Linking.openURL(`mailto:${listing.host_email}`)}><Ionicons name="mail-outline" size={17} color={Colors.primary} /><Text style={styles.contactPillText}>Email</Text></TouchableOpacity>}
                {!!listing.user_id && !listing.created_by_admin && <TouchableOpacity style={styles.contactPill} onPress={handleContact}><Ionicons name="chatbubble-outline" size={17} color={Colors.primary} /><Text style={styles.contactPillText}>Message</Text></TouchableOpacity>}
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
                  {user?.id === review.reviewer_id && (
                    <TouchableOpacity onPress={() => handleDeleteReview(review.id)} hitSlop={8}>
                      <Ionicons name="trash-outline" size={16} color={Colors.destructive} />
                    </TouchableOpacity>
                  )}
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
              title={listing.created_by_admin && !listing.user_id ? 'Call Owner' : 'Message Owner'}
              onPress={handleContact}
              icon={<Ionicons name={listing.created_by_admin && !listing.user_id ? 'call-outline' : 'chatbubble-outline'} size={18} color="#fff" />}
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
  expiryRow: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: Colors.primaryLighter, borderRadius: Radius.md, padding: 12 },
  expiryText: { fontSize: FontSize.sm, color: Colors.text.secondary, fontWeight: FontWeight.medium },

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
  contactRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  contactPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: Colors.primaryLighter, borderRadius: Radius.full, paddingHorizontal: 13, paddingVertical: 8 },
  contactPillText: { color: Colors.primaryDarker, fontSize: FontSize.sm, fontWeight: FontWeight.semibold },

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
