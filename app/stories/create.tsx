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
import { api } from '../../src/lib/api';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import { STORY_CATEGORIES } from '../../src/lib/constants';

export default function CreateStoryScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const pickImages = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 4,
    });
    if (!res.canceled) {
      setImages((prev) => [...prev, ...res.assets.map((a) => a.uri)].slice(0, 4));
    }
  };

  const handlePublish = async () => {
    if (!title.trim()) { Toast.show({ type: 'error', text1: 'Title is required' }); return; }
    if (!description.trim()) { Toast.show({ type: 'error', text1: 'Description is required' }); return; }
    setLoading(true);
    try {
      const media_urls: Array<{ url: string; type: 'image' }> = [];
      for (const uri of images) {
        const filename = uri.split('/').pop() || 'img.jpg';
        const { upload_url, public_url } = await api.upload.presign(filename, 'image/jpeg', 'listing');
        const blob = await fetch(uri).then((r) => r.blob());
        await api.upload.uploadToS3(upload_url, blob, 'image/jpeg');
        media_urls.push({ url: public_url, type: 'image' });
      }
      await api.stories.create({ title: title.trim(), description: description.trim(), category, media_urls });
      Toast.show({ type: 'success', text1: 'Story published!' });
      router.back();
    } catch {
      Toast.show({ type: 'error', text1: 'Could not publish story' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Images */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add Photos (optional)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imagesRow}>
              {images.map((uri, i) => (
                <View key={i} style={styles.imgWrap}>
                  <Image source={{ uri }} style={styles.img} contentFit="cover" />
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    <Ionicons name="close-circle" size={20} color={Colors.destructive} />
                  </TouchableOpacity>
                </View>
              ))}
              {images.length < 4 && (
                <TouchableOpacity style={styles.addImgBtn} onPress={pickImages}>
                  <Ionicons name="camera-outline" size={26} color={Colors.primary} />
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
  scroll: {},
  section: { padding: Spacing.base, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary },
  imagesRow: { gap: Spacing.sm },
  imgWrap: { position: 'relative', width: 90, height: 90 },
  img: { width: 90, height: 90, borderRadius: Radius.md },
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
