import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Share, Linking, Alert, TextInput, Dimensions, FlatList,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import Toast from 'react-native-toast-message';
import * as Haptics from 'expo-haptics';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { useLikedPosts } from '../../src/context/LikedPostsContext';
import { StarRating } from '../../src/components/StarRating';
import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { Listing, Review } from '../../src/lib/types';
import { CATEGORY_LABELS, getRepairServiceLabel } from '../../src/lib/constants';
import { formatDistanceToNow, format } from 'date-fns';

const { width } = Dimensions.get('window');

// A single video cell inside the carousel — must be its own component so the hook is valid.
function CarouselVideoCell({ url, height }: { url: string; height: number }) {
  const player = useVideoPlayer(url);
  return (
    <View style={{ width, height, backgroundColor: '#0B1511', justifyContent: 'center' }}>
      <VideoView
        player={player}
        style={{ width, height }}
        nativeControls
        contentFit="contain"
      />
      {/* Video badge */}
      <View style={styles.videoBadge} pointerEvents="none">
        <Ionicons name="videocam" size={13} color="#fff" />
        <Text style={styles.videoBadgeText}>VIDEO</Text>
      </View>
    </View>
  );
}

type MediaItem = { url: string; type: 'image' | 'video' };

/** Unified carousel that shows images AND videos in a single swipeable strip. */
function PostMediaCarousel({ media }: { media: MediaItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const mediaHeight = Math.min(width, 520);

  if (!media.length) {
    return (
      <View style={[styles.imagePlaceholder, { height: mediaHeight }]}>
        <Ionicons name="image-outline" size={54} color={Colors.primaryLight} />
        <Text style={styles.imagePlaceholderText}>No media available</Text>
      </View>
    );
  }

  return (
    <View style={[styles.carousel, { height: mediaHeight }]}>
      <FlatList
        data={media}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item, index) => `${item.url}-${index}`}
        onMomentumScrollEnd={(event) => {
          setActiveIndex(Math.round(event.nativeEvent.contentOffset.x / width));
        }}
        renderItem={({ item }) =>
          item.type === 'video' ? (
            <CarouselVideoCell url={item.url} height={mediaHeight} />
          ) : (
            <Image
              source={{ uri: item.url }}
              style={{ width, height: mediaHeight }}
              contentFit="cover"
              transition={180}
            />
          )
        }
      />
      {media.length > 1 && (
        <View style={styles.imageCounter}>
          <Text style={styles.imageCounterText}>{activeIndex + 1}/{media.length}</Text>
        </View>
      )}
    </View>
  );
}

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

  // Reload when returning from editing so the map opens the newly saved pin.
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  if (loading) return <LoadingSpinner fullScreen />;
  if (!listing) return null;

  const liked = isLiked(listing.id);
  const images = listing.images || [];
  const videos = listing.videos || [];
  // Combine into one unified media array: images first, then videos.
  const media: MediaItem[] = [
    ...images.map((url) => ({ url, type: 'image' as const })),
    ...videos.map((url) => ({ url, type: 'video' as const })),
  ];
  const rawPriceUnit = listing.price_unit?.trim() || '';
  const priceUnit = rawPriceUnit ? `/${rawPriceUnit.replace(/^per\s+/i, '')}` : '';
  const contactPhone = listing.repair?.contact_phone || listing.contact_phone || listing.host_phone;
  const contactEmail = listing.repair?.contact_email || listing.contact_email || listing.host_email;
  const canMessage = Boolean(listing.user_id)
    && !listing.created_by_admin
    && user?.id !== listing.user_id;
  const price = listing.price == null
    ? 'Contact for price'
    : `LKR ${Number(listing.price).toLocaleString()}`;
  const postedAt = formatDistanceToNow(new Date(listing.created_at), { addSuffix: true });

  const handleLike = async () => {
    if (!user) { router.push('/(auth)/login'); return; }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await toggleLike(listing.id);
  };

  const handleContact = async () => {
    if (listing.created_by_admin) {
      if (contactPhone) await Linking.openURL(`tel:${contactPhone.replace(/\s+/g, '')}`);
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
      message: `Check out this listing on SLbooking: ${listing.title}\n${price}${priceUnit}`,
      title: listing.title,
    });
  };

  const handleMapPress = async () => {
    if (!listing.google_maps_url) return;
    try {
      await Linking.openURL(listing.google_maps_url);
    } catch {
      Toast.show({ type: 'error', text1: 'Could not open Google Maps', text2: 'Please try again.' });
    }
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
        <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
          <View style={styles.topBarSide}>
            <TouchableOpacity style={styles.navIconButton} onPress={() => router.back()} accessibilityLabel="Go back">
              <Ionicons name="chevron-back" size={27} color={Colors.text.primary} />
            </TouchableOpacity>
          </View>
          <View style={styles.navTitleWrap}>
            <Text style={styles.navEyebrow}>SLBOOKING</Text>
            <Text style={styles.navTitle}>Listing</Text>
          </View>
          <View style={[styles.topBarSide, styles.topBarRight]}>
            {user?.id === listing.user_id && (
              <TouchableOpacity style={styles.navIconButton} onPress={() => router.push(`/edit-listing/${listing.id}`)} accessibilityLabel="Edit listing">
                <Ionicons name="create-outline" size={24} color={Colors.primary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.postCard}>
          <TouchableOpacity
            style={styles.postAuthor}
            disabled={!listing.user_id}
            activeOpacity={listing.user_id ? 0.72 : 1}
            onPress={() => listing.user_id && router.push(`/user/${listing.user_id}` as any)}
          >
            <View style={styles.authorAvatarRing}>
              <Image
                source={{ uri: listing.host_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(listing.host_name || 'SLbooking Host')}&background=1F7A5A&color=fff` }}
                style={styles.authorAvatar}
                contentFit="cover"
              />
            </View>
            <View style={styles.authorCopy}>
              <View style={styles.authorNameRow}>
                <Text style={styles.authorName} numberOfLines={1}>{listing.host_name || 'SLbooking Host'}</Text>
              </View>
              <Text style={styles.authorMeta} numberOfLines={1}>
                {CATEGORY_LABELS[listing.category] || listing.category} · {listing.district} · {postedAt}
              </Text>
            </View>
            {listing.is_featured && (
              <View style={styles.featuredPill}>
                <Ionicons name="star" size={11} color={Colors.accent} />
                <Text style={styles.featuredText}>Featured</Text>
              </View>
            )}
          </TouchableOpacity>

          <PostMediaCarousel media={media} />

          <View style={styles.postActions}>
            <View style={styles.postActionsLeft}>
              <TouchableOpacity style={styles.postActionButton} onPress={handleLike} accessibilityLabel={liked ? 'Remove from favourites' : 'Add to favourites'}>
                <Ionicons name={liked ? 'heart' : 'heart-outline'} size={28} color={liked ? Colors.destructive : Colors.text.primary} />
              </TouchableOpacity>
              {canMessage && (
                <TouchableOpacity style={styles.postActionButton} onPress={handleContact} accessibilityLabel="Message owner">
                  <Ionicons name="chatbubble-outline" size={26} color={Colors.text.primary} />
                </TouchableOpacity>
              )}
              {!!contactPhone && (
                <TouchableOpacity style={styles.postActionButton} onPress={() => Linking.openURL(`tel:${contactPhone.replace(/\s+/g, '')}`)} accessibilityLabel="Call owner">
                  <Ionicons name="call-outline" size={25} color={Colors.text.primary} />
                </TouchableOpacity>
              )}
              {!!contactEmail && (
                <TouchableOpacity style={styles.postActionButton} onPress={() => Linking.openURL(`mailto:${contactEmail}`)} accessibilityLabel="Email owner">
                  <Ionicons name="mail-outline" size={26} color={Colors.text.primary} />
                </TouchableOpacity>
              )}
            </View>
            <TouchableOpacity style={styles.postActionButton} onPress={handleShare} accessibilityLabel="Share listing">
              <Ionicons name="paper-plane-outline" size={27} color={Colors.text.primary} />
            </TouchableOpacity>
          </View>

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
          {!!listing.repair?.tagline && <Text style={styles.tagline}>{listing.repair.tagline}</Text>}

          {/* Price */}
          <View style={styles.priceRow}>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.priceBadge}>
              <Text style={styles.price}>{price}</Text>
              {listing.price != null && priceUnit && <Text style={styles.priceUnit}>{priceUnit}</Text>}
            </LinearGradient>
            <View style={styles.viewsRow}>
              <Ionicons name="eye-outline" size={14} color={Colors.text.tertiary} />
              <Text style={styles.views}>{listing.view_count.toLocaleString()} views</Text>
            </View>
          </View>

          {/* Location */}
          <TouchableOpacity
            style={styles.locationCard}
            onPress={handleMapPress}
            disabled={!listing.google_maps_url}
            accessibilityRole={listing.google_maps_url ? 'link' : 'text'}
            accessibilityLabel={`${[listing.address, listing.district, listing.province].filter(Boolean).join(', ')}. ${listing.google_maps_url ? 'Open exact location in Google Maps' : 'Exact pin not provided'}`}
          >
            <LinearGradient colors={[Colors.primaryLighter, Colors.surface]} style={styles.locationInner}>
              <Ionicons name="location" size={20} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.locationDistrict}>{listing.district}, {listing.province}</Text>
                {listing.address && <Text style={styles.locationAddress}>{listing.address}</Text>}
                {!listing.google_maps_url && <Text style={styles.locationAddress}>Exact pin not provided</Text>}
              </View>
              {!!listing.google_maps_url && (
                <View style={styles.mapBtn}>
                  <Ionicons name="map-outline" size={16} color={Colors.primary} />
                  <Text style={styles.mapBtnText}>Map</Text>
                </View>
              )}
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
              {listing.description || 'No description provided.'}
            </Text>
            {(listing.description?.length || 0) > 200 && (
              <TouchableOpacity onPress={() => setDescExpanded((e) => !e)}>
                <Text style={styles.expandLink}>{descExpanded ? 'Show less' : 'Read more'}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Category-specific specs */}
          {listing.repair && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Repair Service Details</Text>
              <View style={styles.specsGrid}>
                {renderSpec('construct-outline', 'Service Type', getRepairServiceLabel(listing.repair.service_type))}
                {renderSpec('call-outline', 'Contact Phone', listing.repair.contact_phone)}
                {renderSpec('mail-outline', 'Contact Email', listing.repair.contact_email)}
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
                {renderSpec('cash-outline', 'Annual revenue', listing.business.annual_revenue == null ? null : `LKR ${Number(listing.business.annual_revenue).toLocaleString()}`)}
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
          {(listing.host_name || contactPhone || contactEmail || listing.host_avatar) && (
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
                  {!!contactPhone && <Text style={styles.ownerJoined}>{contactPhone}</Text>}
                  {!!contactEmail && <Text style={styles.ownerEmail}>{contactEmail}</Text>}
                </View>
                {!!listing.user_id && <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />}
              </TouchableOpacity>
              <View style={styles.contactRow}>
                {!!contactPhone && <TouchableOpacity style={styles.contactPill} onPress={() => Linking.openURL(`tel:${contactPhone.replace(/\s+/g, '')}`)}><Ionicons name="call-outline" size={17} color={Colors.primary} /><Text style={styles.contactPillText}>Call</Text></TouchableOpacity>}
                {!!contactEmail && <TouchableOpacity style={styles.contactPill} onPress={() => Linking.openURL(`mailto:${contactEmail}`)}><Ionicons name="mail-outline" size={17} color={Colors.primary} /><Text style={styles.contactPillText}>Email</Text></TouchableOpacity>}
                {canMessage && <TouchableOpacity style={styles.contactPill} onPress={handleContact}><Ionicons name="chatbubble-outline" size={17} color={Colors.primary} /><Text style={styles.contactPillText}>Message</Text></TouchableOpacity>}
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
            {(canMessage || contactPhone || contactEmail) && (
              <Button
                title={canMessage ? 'Message Owner' : contactPhone ? 'Call Owner' : 'Email Owner'}
                onPress={canMessage
                  ? handleContact
                  : contactPhone
                    ? () => Linking.openURL(`tel:${contactPhone.replace(/\s+/g, '')}`)
                    : () => Linking.openURL(`mailto:${contactEmail}`)}
                icon={<Ionicons name={canMessage ? 'chatbubble-outline' : contactPhone ? 'call-outline' : 'mail-outline'} size={18} color="#fff" />}
                style={styles.contactBtn}
                fullWidth
              />
            )}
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
  carousel: { position: 'relative', backgroundColor: Colors.primaryDarker },
  imagePlaceholder: {
    alignItems: 'center', justifyContent: 'center', gap: Spacing.sm,
    backgroundColor: Colors.primaryDarker,
  },
  imagePlaceholderText: { fontSize: FontSize.sm, color: Colors.primaryLight, fontWeight: FontWeight.medium },
  videoSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  videoItem: {
    width: '100%', height: 220, borderRadius: Radius.md,
    backgroundColor: Colors.primaryDarker, marginTop: 6,
  },
  videoBadge: {
    position: 'absolute', bottom: 10, left: 12,
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 5,
  },
  videoBadgeText: { color: '#fff', fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 0.5 },
  imageCounter: {
    position: 'absolute', top: 12, right: 12,
    minWidth: 44, alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: Radius.full, backgroundColor: 'rgba(18,36,31,0.72)',
  },
  imageCounterText: { color: '#fff', fontSize: FontSize.xs, fontWeight: FontWeight.bold },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingBottom: 8,
    backgroundColor: Colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.border,
    zIndex: 10,
  },
  topBarSide: { width: 56, minHeight: 42, justifyContent: 'center' },
  topBarRight: { alignItems: 'flex-end' },
  navIconButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  navTitleWrap: { alignItems: 'center' },
  navEyebrow: { color: Colors.primary, fontSize: 9, fontWeight: FontWeight.extrabold, letterSpacing: 1.8 },
  navTitle: { color: Colors.text.primary, fontSize: FontSize.base, fontWeight: FontWeight.bold, marginTop: 1 },
  postCard: { backgroundColor: Colors.surface },
  postAuthor: {
    minHeight: 68, paddingHorizontal: Spacing.base, paddingVertical: 10,
    flexDirection: 'row', alignItems: 'center', gap: 11,
  },
  authorAvatarRing: {
    width: 46, height: 46, borderRadius: 23, padding: 2,
    borderWidth: 2, borderColor: Colors.primary,
  },
  authorAvatar: { width: '100%', height: '100%', borderRadius: 20 },
  authorCopy: { flex: 1, minWidth: 0 },
  authorNameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  authorName: { maxWidth: '88%', color: Colors.text.primary, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  authorMeta: { color: Colors.text.secondary, fontSize: FontSize.xs, marginTop: 3 },
  featuredPill: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: Radius.full, paddingHorizontal: 9, paddingVertical: 5,
    backgroundColor: '#FBF5E8', borderWidth: 1, borderColor: '#E9D8AF',
  },
  featuredText: { color: '#765B24', fontSize: 10, fontWeight: FontWeight.bold },
  postActions: {
    minHeight: 56, paddingHorizontal: Spacing.sm,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  postActionsLeft: { flexDirection: 'row', alignItems: 'center', gap: 1 },
  postActionButton: { width: 43, height: 46, alignItems: 'center', justifyContent: 'center' },
  content: {
    paddingHorizontal: Spacing.base, paddingBottom: Spacing.xl,
    gap: Spacing.md, backgroundColor: Colors.surface,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  titleLeft: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold, color: Colors.text.primary, lineHeight: 30 },
  tagline: { fontSize: FontSize.base, color: Colors.text.secondary, lineHeight: 22, fontStyle: 'italic' },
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
  ownerEmail: { fontSize: FontSize.xs, color: Colors.primary, marginTop: 2 },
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
