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
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { LocalAsset } from '../../src/lib/types';

export default function EditProfileScreen() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [location, setLocation] = useState(user?.location || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarAsset, setAvatarAsset] = useState<LocalAsset | null>(null);
  const [loading, setLoading] = useState(false);

  const avatarUrl = avatarAsset?.uri || user?.avatar
    || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || '')}&background=10b981&color=fff&size=200`;

  const pickAvatar = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      const asset = res.assets[0];
      const type = asset.mimeType || 'image/jpeg';
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(type) || (asset.fileSize && asset.fileSize > 2 * 1024 * 1024)) {
        Toast.show({ type: 'error', text1: 'Choose JPG, PNG, WebP or GIF up to 2 MB.' });
        return;
      }
      setAvatarAsset({ uri: asset.uri, name: asset.fileName || 'avatar.jpg', type, size: asset.fileSize });
    }
  };

  const handleSave = async () => {
    if (!name.trim() || !phone.trim()) {
      Toast.show({ type: 'error', text1: 'Name and phone are required for a complete profile.' });
      return;
    }
    setLoading(true);
    try {
      let avatarPublicUrl = user?.avatar;
      if (avatarAsset) {
        avatarPublicUrl = await api.upload.avatar(avatarAsset);
      }
      const updated = await api.users.updateMe({
        name: name.trim(),
        phone: phone.trim(),
        location: location.trim(),
        bio: bio.trim(),
        avatar: avatarPublicUrl,
      });
      updateUser({ name: updated.name, phone: updated.phone, location: updated.location, bio: updated.bio, avatar: avatarPublicUrl });
      Toast.show({ type: 'success', text1: 'Profile updated!' });
      router.back();
    } catch {
      Toast.show({ type: 'error', text1: 'Could not update profile' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Avatar */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              <Image source={{ uri: avatarUrl }} style={styles.avatar} contentFit="cover" />
              <TouchableOpacity style={styles.changeAvatarBtn} onPress={pickAvatar}>
                <Ionicons name="camera" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
            <TouchableOpacity onPress={pickAvatar}>
              <Text style={styles.changeAvatarText}>Change photo</Text>
            </TouchableOpacity>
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
  form: { gap: Spacing.md },
});
