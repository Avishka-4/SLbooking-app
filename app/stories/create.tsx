import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import { STORY_CATEGORIES } from '../../src/lib/constants';
import type { LocalAsset, StoryMedia } from '../../src/lib/types';

type SelectedStoryAsset = LocalAsset & { mediaType: 'image' | 'video' };

export default function CreateStoryScreen() {
  const { user, loading: authLoading } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Travel');
  const [media, setMedia] = useState<SelectedStoryAsset[]>([]);
  const [loading, setLoading] = useState(false);

  const pickMedia = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 5,
    });
    if (!res.canceled) {
      const valid = res.assets.flatMap((asset): SelectedStoryAsset[] => {
        const type = asset.mimeType || (asset.type === 'video' ? 'video/mp4' : 'image/jpeg');
        const allowed = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/quicktime', 'video/webm'].includes(type);
        if (!allowed || (asset.fileSize && asset.fileSize > 5 * 1024 * 1024)) return [];
        return [{ uri: asset.uri, name: asset.fileName || (asset.type === 'video' ? 'story.mp4' : 'story.jpg'), type, size: asset.fileSize, mediaType: asset.type === 'video' ? 'video' : 'image' }];
      });
      if (valid.length !== res.assets.length) Toast.show({ type: 'info', text1: 'Some files were skipped', text2: 'Story media must use an allowed format and be no larger than 5 MB.' });
      setMedia((prev) => [...prev, ...valid].slice(0, 5));
    }
  };

  const handlePublish = async () => {
    if (!user) { router.replace('/(auth)/login'); return; }
    if (!title.trim()) { Toast.show({ type: 'error', text1: 'Title is required' }); return; }
    if (!description.trim()) { Toast.show({ type: 'error', text1: 'Description is required' }); return; }
    setLoading(true);
    try {
      const media_urls: StoryMedia[] = [];
      for (const asset of media) {
        media_urls.push(await api.upload.storyMedia(asset));
      }
      await api.stories.create({ title: title.trim(), description: description.trim(), category, media_urls });
      Toast.show({ type: 'success', text1: 'Story published!' });
      router.back();
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Could not publish story', text2: error?.message });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) return <LoadingSpinner fullScreen />;
  if (!user) {
    return (
      <SafeAreaView style={styles.authRequired}>
        <Ionicons name="people-outline" size={42} color={Colors.primary} />
        <Text style={styles.authTitle}>Sign in to share a story</Text>
        <Text style={styles.authText}>Community stories remain available to browse without an account.</Text>
        <Button title="Sign In" onPress={() => router.replace('/(auth)/login')} />
        <TouchableOpacity onPress={() => router.replace('/stories/index')}>
          <Text style={styles.browseText}>Continue browsing stories</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Images */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add Images or Videos (optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imagesRow}>
              {media.map((asset, i) => (
                <View key={i} style={styles.imgWrap}>
                  {asset.mediaType === 'image' ? <Image source={{ uri: asset.uri }} style={styles.img} contentFit="cover" /> : <View style={[styles.img, styles.videoPreview]}><Ionicons name="videocam" size={28} color="#fff" /><Text style={styles.videoText}>Video</Text></View>}
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => setMedia((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    <Ionicons name="close-circle" size={20} color={Colors.destructive} />
                  </TouchableOpacity>
                </View>
              ))}
              {media.length < 5 && (
                <TouchableOpacity style={styles.addImgBtn} onPress={pickMedia}>
                  <Ionicons name="images-outline" size={26} color={Colors.primary} />
                  <Text style={styles.addImgText}>Add</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>

          {/* Form */}
          <View style={styles.section}>
            <Input
              label="Story Title"
              value={title}
              onChangeText={setTitle}
              placeholder="Share your experience title..."
              maxLength={150}
            />
            <Input
              label="Your Story"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={8}
              style={{ minHeight: 160, textAlignVertical: 'top' }}
              placeholder="Write your story in detail. Share tips, experiences, or anything useful for the community..."
              maxLength={3000}
            />
            <Text style={styles.charCount}>{description.length}/3000</Text>
          </View>

          {/* Category */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category</Text>
            <View style={styles.catGrid}>
              {STORY_CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.catChip, category === cat && styles.catChipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.catText, category === cat && styles.catTextActive]}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.submitSection}>
            <Button
              title="Publish Story"
              onPress={handlePublish}
              loading={loading}
              fullWidth size="lg"
              icon={<Ionicons name="send-outline" size={18} color="#fff" />}
            />
          </View>
          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  authRequired: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: Spacing.xl, gap: Spacing.md, backgroundColor: Colors.background,
  },
  authTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: Colors.text.primary, textAlign: 'center' },
  authText: { fontSize: FontSize.sm, color: Colors.text.secondary, lineHeight: 21, textAlign: 'center' },
  browseText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
  scroll: {},
  section: { padding: Spacing.base, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary },
  imagesRow: { gap: Spacing.sm },
  imgWrap: { position: 'relative', width: 90, height: 90 },
  img: { width: 90, height: 90, borderRadius: Radius.md },
  videoPreview: { backgroundColor: Colors.primaryDarker, alignItems: 'center', justifyContent: 'center', gap: 3 },
  videoText: { color: '#fff', fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
  removeBtn: { position: 'absolute', top: -6, right: -6 },
  addImgBtn: {
    width: 90, height: 90, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.borderFocus, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4,
    backgroundColor: Colors.primaryLighter,
  },
  addImgText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold },
  charCount: { fontSize: FontSize.xs, color: Colors.text.tertiary, textAlign: 'right', marginTop: -8 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catChip: {
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: Radius.full, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  catChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catText: { fontSize: FontSize.sm, color: Colors.text.secondary, fontWeight: FontWeight.medium },
  catTextActive: { color: '#fff' },
  submitSection: { padding: Spacing.base },
});
