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
import { Colors, FontSize, FontWeight, Spacing } from '../../src/lib/theme';
import { resolveMediaUrl } from '../../src/lib/config';
import type { LocalAsset } from '../../src/lib/types';

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;
const AVATAR_MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};
const AVATAR_EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function extensionFrom(value?: string | null): string | undefined {
  const clean = value?.split(/[?#]/)[0];
  const match = clean?.match(/\.([a-zA-Z0-9]+)$/);
  return match?.[1]?.toLowerCase();
}

function normalizeAvatarAsset(asset: ImagePicker.ImagePickerAsset): LocalAsset | null {
  const rawMime = asset.mimeType?.toLowerCase().split(';')[0].trim();
  const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
  const uriExtension = extensionFrom(asset.uri);
  const filenameExtension = extensionFrom(asset.fileName);
  const inferredMime = (uriExtension && AVATAR_MIME_BY_EXTENSION[uriExtension])
    || (filenameExtension && AVATAR_MIME_BY_EXTENSION[filenameExtension]);
  const type = normalizedMime && AVATAR_EXTENSION_BY_MIME[normalizedMime]
    ? normalizedMime
    : inferredMime;

  if (!type) return null;

  const extension = AVATAR_EXTENSION_BY_MIME[type];
  const originalBase = asset.fileName
    ?.replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return {
    uri: asset.uri,
    name: `${originalBase || 'avatar'}-${Date.now()}.${extension}`,
    type,
    size: asset.fileSize ?? asset.file?.size,
    file: asset.file,
  };
}

export default function EditProfileScreen() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.location || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarAsset, setAvatarAsset] = useState<LocalAsset | null>(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  const avatarUrl = avatarAsset?.uri || user?.avatar
    || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || '')}&background=10b981&color=fff&size=200`;

  const pickAvatar = async () => {
    try {
      // Android's system photo picker grants access to the selected file and
      // does not need broad storage permission. iOS still needs the library
      // permission declared by the expo-image-picker config plugin.
      if (Platform.OS === 'ios') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Toast.show({
            type: 'error',
            text1: 'Photo access is required',
            text2: permission.canAskAgain
              ? 'Allow photo access and try again.'
              : 'Enable Photos access for SLbooking in Settings.',
          });
          return;
        }
      }

      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: false,
        exif: false,
        preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
      });
      if (res.canceled || !res.assets[0]) return;

      const selected = normalizeAvatarAsset(res.assets[0]);
      if (!selected) {
        Toast.show({ type: 'error', text1: 'Unsupported image', text2: 'Choose a JPG, PNG, WebP or GIF image.' });
        return;
      }
      if (selected.size != null && selected.size > MAX_AVATAR_SIZE) {
        Toast.show({ type: 'error', text1: 'Image is too large', text2: 'Avatar images can be up to 2 MB.' });
        return;
      }

      setAvatarAsset(selected);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Could not open your photos',
        text2: error?.message || 'Please try again.',
      });
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !phone.trim()) {
      Toast.show({ type: 'error', text1: 'Name and phone are required for a complete profile.' });
      return;
    }
    setLoading(true);
    setUploadProgress(avatarAsset ? 0 : null);
    try {
      let uploadedAvatarUrl: string | undefined;
      if (avatarAsset) {
        uploadedAvatarUrl = await api.upload.avatar(avatarAsset, setUploadProgress);
      }
      const updated = await api.users.updateMe({
        name: name.trim(),
        phone: phone.trim(),
        location: location.trim(),
        bio: bio.trim(),
        ...(uploadedAvatarUrl ? { avatar: uploadedAvatarUrl } : {}),
      });

      // PATCH is the authoritative result for this save. Refresh the session as
      // a best-effort follow-up, but do not report a failed upload merely because
      // that second request is briefly unavailable or formats the URL differently.
      let refreshed: Awaited<ReturnType<typeof api.auth.me>> | undefined;
      try {
        refreshed = await api.auth.me();
      } catch {
        // The next normal session refresh will reconcile any other server fields.
      }
      const expectedAvatar = resolveMediaUrl(uploadedAvatarUrl);
      const latest = refreshed || updated;
      updateUser({
        ...latest,
        name: latest.name || updated.name || name.trim(),
        phone: latest.phone ?? updated.phone ?? phone.trim(),
        location: latest.location ?? updated.location ?? location.trim(),
        bio: latest.bio ?? updated.bio ?? bio.trim(),
        avatar: uploadedAvatarUrl
          ? updated.avatar || expectedAvatar || refreshed?.avatar || user?.avatar
          : refreshed?.avatar || updated.avatar || user?.avatar,
      });
      setAvatarAsset(null);
      Toast.show({ type: 'success', text1: 'Profile updated!' });
      router.back();
    } catch (error: any) {
      const photoFailure = Boolean(avatarAsset)
        || (typeof error?.code === 'string' && error.code.startsWith('AVATAR_'));
      Toast.show({
        type: 'error',
        text1: photoFailure ? 'Could not update profile photo' : 'Could not update profile',
        text2: error?.message || 'Please check your connection and try again.',
      });
    } finally {
      setLoading(false);
      setUploadProgress(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Avatar */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              <Image
                source={{ uri: avatarUrl }}
                style={styles.avatar}
                contentFit="cover"
                recyclingKey={avatarUrl}
                transition={160}
              />
              <TouchableOpacity style={styles.changeAvatarBtn} onPress={pickAvatar}>
                <Ionicons name="camera" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={pickAvatar}>
              <Text style={styles.changeAvatarText}>Change photo</Text>
            </TouchableOpacity>
            <Text style={styles.avatarHint}>JPG, PNG, WebP or GIF · Maximum 2 MB</Text>
            {uploadProgress != null && (
              <Text style={styles.uploadProgress}>Uploading photo… {uploadProgress}%</Text>
            )}
          </View>

          <View style={styles.form}>
            <Input
              label="Full Name"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              leftIcon={<Ionicons name="person-outline" size={20} color={Colors.text.tertiary} />}
            />
            <Input
              label="Phone"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              leftIcon={<Ionicons name="call-outline" size={20} color={Colors.text.tertiary} />}
              placeholder="+94 77 123 4567"
            />
            <Input
              label="Location"
              value={location}
              onChangeText={setLocation}
              leftIcon={<Ionicons name="location-outline" size={20} color={Colors.text.tertiary} />}
              placeholder="e.g., Colombo, Sri Lanka"
            />
            <Input
              label="Bio"
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={4}
              style={{ minHeight: 100, textAlignVertical: 'top' }}
              placeholder="Tell others about yourself..."
              maxLength={300}
            />

            <Button title="Save Changes" onPress={handleSave} loading={loading} fullWidth size="lg" />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.base, gap: Spacing.lg },
  avatarSection: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.lg },
  avatarWrap: { position: 'relative' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 3, borderColor: Colors.primaryLight },
  changeAvatarBtn: {
    position: 'absolute', bottom: 0, right: 0,
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  changeAvatarText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
  avatarHint: { fontSize: FontSize.xs, color: Colors.text.tertiary, textAlign: 'center' },
  uploadProgress: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold },
  form: { gap: Spacing.md },
});
