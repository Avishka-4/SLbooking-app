import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import { STORY_CATEGORIES } from '../../src/lib/constants';
import type { LocalAsset, StoryMedia } from '../../src/lib/types';

const MAX_MEDIA = 5;
const MAX_MEDIA_BYTES = 5 * 1024 * 1024;

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
};

const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/quicktime': 'mov',
  'video/webm': 'webm',
};

type SelectedStoryAsset = LocalAsset & {
  id: string;
  mediaType: 'image' | 'video';
  progress: number;
};

function extensionFrom(value?: string | null): string | undefined {
  const clean = value?.split(/[?#]/)[0];
  return clean?.match(/\.([a-zA-Z0-9]+)$/)?.[1]?.toLowerCase();
}

function normalizeStoryAsset(asset: ImagePicker.ImagePickerAsset): SelectedStoryAsset | null {
  const rawMime = asset.mimeType?.toLowerCase().split(';')[0].trim();
  const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  const inferredMime = MIME_BY_EXTENSION[extensionFrom(asset.fileName) || '']
    || MIME_BY_EXTENSION[extensionFrom(asset.uri) || ''];
  const type = normalizedMime && EXTENSION_BY_MIME[normalizedMime]
    ? normalizedMime
    : inferredMime;

  if (!type) return null;

  const mediaType = type.startsWith('video/') ? 'video' : 'image';
  const extension = EXTENSION_BY_MIME[type];
  const originalBase = asset.fileName
    ?.replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    uri: asset.uri,
    name: `${originalBase || `story-${mediaType}`}.${extension}`,
    type,
    size: asset.fileSize ?? asset.file?.size,
    file: asset.file,
    mediaType,
    progress: 0,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function storyTextToHtml(value: string): string {
  return value
    .trim()
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export default function CreateStoryScreen() {
  const { user, loading: authLoading } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<(typeof STORY_CATEGORIES)[number]>('Travel');
  const [media, setMedia] = useState<SelectedStoryAsset[]>([]);
  const [publishing, setPublishing] = useState(false);
  const [uploadedCount, setUploadedCount] = useState(0);

  const remainingSlots = MAX_MEDIA - media.length;
  const publishLabel = useMemo(() => {
    if (!publishing) return 'Publish Blog';
    if (!media.length || uploadedCount >= media.length) return 'Publishing Blog…';
    return `Uploading ${Math.min(uploadedCount + 1, media.length)} of ${media.length}…`;
  }, [media.length, publishing, uploadedCount]);

  const pickMedia = async () => {
    if (!remainingSlots || publishing) return;

    try {
      if (Platform.OS === 'ios') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Toast.show({
            type: 'error',
            text1: 'Photo access is required',
            text2: permission.canAskAgain
              ? 'Allow access and try again.'
              : 'Enable Photos access for SLbooking in Settings.',
          });
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: true,
        selectionLimit: remainingSlots,
        quality: 0.8,
        base64: false,
        exif: false,
      });
      if (result.canceled) return;

      const normalized = result.assets.map(normalizeStoryAsset);
      const accepted = normalized.filter((asset): asset is SelectedStoryAsset => (
        Boolean(asset) && (asset!.size == null || asset!.size! <= MAX_MEDIA_BYTES)
      ));
      const rejectedCount = normalized.length - accepted.length;

      setMedia((current) => [...current, ...accepted].slice(0, MAX_MEDIA));
      void Haptics.selectionAsync();

      if (rejectedCount) {
        Toast.show({
          type: 'info',
          text1: `${rejectedCount} ${rejectedCount === 1 ? 'file was' : 'files were'} skipped`,
          text2: 'Use JPG, PNG, WebP, MP4, MOV or WebM files up to 5 MB each.',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Could not open your media library',
        text2: error?.message || 'Please try again.',
      });
    }
  };

  const updateProgress = (id: string, progress: number) => {
    setMedia((current) => current.map((asset) => (
      asset.id === id ? { ...asset, progress } : asset
    )));
  };

  const handlePublish = async () => {
    if (!user) {
      router.replace('/(auth)/login');
      return;
    }
    if (!title.trim()) {
      Toast.show({ type: 'error', text1: 'Blog title is required' });
      return;
    }
    if (!description.trim()) {
      Toast.show({ type: 'error', text1: 'Blog content is required' });
      return;
    }
    if (!STORY_CATEGORIES.includes(category)) {
      Toast.show({ type: 'error', text1: 'Choose a valid category' });
      return;
    }

    setPublishing(true);
    setUploadedCount(0);
    try {
      const mediaUrls: StoryMedia[] = [];
      for (let index = 0; index < media.length; index += 1) {
        const asset = media[index];
        const uploaded = await api.upload.storyMedia(
          asset,
          (progress) => updateProgress(asset.id, progress),
        );
        mediaUrls.push(uploaded);
        setUploadedCount(index + 1);
      }

      const createdStory = await api.stories.create({
        title: title.trim(),
        description: storyTextToHtml(description),
        category,
        media_urls: mediaUrls,
      });

      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Toast.show({ type: 'success', text1: 'Blog published successfully' });
      router.replace({
        pathname: '/stories',
        params: { published: createdStory.id },
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Could not publish blog',
        text2: error?.message || 'Please check your connection and try again.',
      });
    } finally {
      setPublishing(false);
    }
  };

  if (authLoading) return <LoadingSpinner fullScreen />;
  if (!user) {
    return (
      <SafeAreaView style={styles.authRequired}>
        <Ionicons name="newspaper-outline" size={44} color={Colors.primary} />
        <Text style={styles.authTitle}>Sign in to post a blog</Text>
        <Text style={styles.authText}>Anyone can browse Community Stories. An account is required only to publish or vote.</Text>
        <Button title="Sign In" onPress={() => router.replace('/(auth)/login')} />
        <TouchableOpacity onPress={() => router.replace('/stories')}>
          <Text style={styles.browseText}>Continue browsing stories</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.introCard, Shadow.sm]}>
            <View style={styles.introIcon}>
              <Ionicons name="book-outline" size={24} color={Colors.primary} />
            </View>
            <View style={styles.flex}>
              <Text style={styles.introTitle}>Share with the community</Text>
              <Text style={styles.introText}>Publish a helpful experience, guide or recommendation.</Text>
            </View>
          </View>

          <View style={[styles.card, Shadow.sm]}>
            <Input
              label="Blog Title"
              value={title}
              onChangeText={setTitle}
              placeholder="Give your story a clear title"
              maxLength={150}
              editable={!publishing}
            />
            <Input
              label="Your Blog"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={9}
              style={styles.storyInput}
              placeholder="Write your experience, advice or guide…"
              maxLength={3000}
              editable={!publishing}
            />
            <Text style={styles.charCount}>{description.length}/3000</Text>
          </View>

          <View style={[styles.card, Shadow.sm]}>
            <Text style={styles.sectionTitle}>Category</Text>
            <View style={styles.categoryGrid}>
              {STORY_CATEGORIES.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.categoryChip, category === item && styles.categoryChipActive]}
                  onPress={() => {
                    setCategory(item);
                    void Haptics.selectionAsync();
                  }}
                  disabled={publishing}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={[styles.card, Shadow.sm]}>
            <View style={styles.mediaHeader}>
              <View style={styles.flex}>
                <Text style={styles.sectionTitle}>Images or Videos</Text>
                <Text style={styles.mediaHint}>Up to 5 files · Maximum 5 MB each</Text>
              </View>
              <Text style={styles.mediaCount}>{media.length}/{MAX_MEDIA}</Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.mediaRow}>
              {media.map((asset) => (
                <View key={asset.id} style={styles.mediaItem}>
                  {asset.mediaType === 'image' ? (
                    <Image source={{ uri: asset.uri }} style={styles.mediaPreview} contentFit="cover" />
                  ) : (
                    <View style={[styles.mediaPreview, styles.videoPreview]}>
                      <Ionicons name="videocam" size={28} color="#fff" />
                      <Text style={styles.videoText}>Video</Text>
                    </View>
                  )}
                  {!publishing && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => setMedia((current) => current.filter((item) => item.id !== asset.id))}
                      accessibilityLabel={`Remove ${asset.name}`}
                    >
                      <Ionicons name="close" size={15} color="#fff" />
                    </TouchableOpacity>
                  )}
                  {publishing && (
                    <View style={styles.progressOverlay}>
                      <Text style={styles.progressText}>{asset.progress}%</Text>
                      <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: `${asset.progress}%` }]} />
                      </View>
                    </View>
                  )}
                </View>
              ))}

              {remainingSlots > 0 && !publishing && (
                <TouchableOpacity style={styles.addMediaButton} onPress={pickMedia} activeOpacity={0.8}>
                  <Ionicons name="images-outline" size={27} color={Colors.primary} />
                  <Text style={styles.addMediaText}>Add media</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
            <Text style={styles.formatHint}>JPG, PNG, WebP, MP4, MOV or WebM</Text>
          </View>

          <Button
            title={publishLabel}
            onPress={handlePublish}
            loading={publishing}
            disabled={publishing}
            fullWidth
            size="lg"
            icon={<Ionicons name="send-outline" size={18} color="#fff" />}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  authRequired: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
    backgroundColor: Colors.background,
  },
  authTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text.primary, textAlign: 'center' },
  authText: { fontSize: FontSize.sm, color: Colors.text.secondary, lineHeight: 21, textAlign: 'center' },
  browseText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
  scroll: { padding: Spacing.base, paddingBottom: 48, gap: Spacing.md },
  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: Radius.xl,
    padding: Spacing.base,
    backgroundColor: Colors.primaryLighter,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
  },
  introIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  introTitle: { fontSize: FontSize.base, color: Colors.primaryDarker, fontWeight: FontWeight.bold },
  introText: { marginTop: 3, fontSize: FontSize.xs, lineHeight: 18, color: Colors.text.secondary },
  card: {
    padding: Spacing.base,
    gap: Spacing.md,
    borderRadius: Radius.xl,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  storyInput: { minHeight: 170, textAlignVertical: 'top' },
  charCount: { marginTop: -8, textAlign: 'right', fontSize: FontSize.xs, color: Colors.text.tertiary },
  sectionTitle: { fontSize: FontSize.base, color: Colors.text.primary, fontWeight: FontWeight.bold },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  categoryChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  categoryChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  categoryText: { fontSize: FontSize.sm, color: Colors.text.secondary, fontWeight: FontWeight.medium },
  categoryTextActive: { color: '#fff' },
  mediaHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  mediaHint: { marginTop: 3, fontSize: FontSize.xs, color: Colors.text.secondary },
  mediaCount: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.bold },
  mediaRow: { gap: Spacing.sm, paddingVertical: 4 },
  mediaItem: { position: 'relative', width: 112, height: 112, borderRadius: Radius.lg, overflow: 'hidden' },
  mediaPreview: { width: '100%', height: '100%', borderRadius: Radius.lg },
  videoPreview: { alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: Colors.primaryDarker },
  videoText: { fontSize: FontSize.xs, color: '#fff', fontWeight: FontWeight.semibold },
  removeButton: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 25,
    height: 25,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,23,42,0.78)',
  },
  progressOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    padding: 12,
    backgroundColor: 'rgba(5,46,35,0.75)',
  },
  progressText: { color: '#fff', fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  progressTrack: { width: '100%', height: 4, overflow: 'hidden', borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.3)' },
  progressFill: { height: '100%', borderRadius: 2, backgroundColor: '#fff' },
  addMediaButton: {
    width: 112,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLighter,
  },
  addMediaText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold },
  formatHint: { fontSize: FontSize.xs, color: Colors.text.tertiary },
});
