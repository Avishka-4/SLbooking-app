import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { Colors, FontSize, FontWeight, Radius, Shadow, Spacing } from '../../src/lib/theme';
import type { PublicUser } from '../../src/lib/types';

export default function NewMessageScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PublicUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [opening, setOpening] = useState<string | null>(null);

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try { setResults(await api.users.search(query)); } catch { setResults([]); } finally { setLoading(false); }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const start = async (profile: PublicUser) => {
    if (!profile.id) return;
    setOpening(profile.id);
    try {
      const conversation = await api.conversations.create(profile.id);
      router.replace(`/conversation/${conversation.id}`);
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Could not start conversation', text2: error?.message });
    } finally { setOpening(null); }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}><Text style={styles.title}>New message</Text><Text style={styles.sub}>Search by name or email (minimum two characters).</Text></View>
      <View style={[styles.search, Shadow.sm]}><Ionicons name="search-outline" size={19} color={Colors.text.tertiary} /><TextInput value={query} onChangeText={setQuery} style={styles.input} placeholder="Search SLbooking users" placeholderTextColor={Colors.text.tertiary} autoFocus /></View>
      {loading && <ActivityIndicator color={Colors.primary} style={{ marginTop: 24 }} />}
      <FlatList data={results} keyExtractor={(item, index) => item.id || `${item.name}-${index}`} contentContainerStyle={styles.list} renderItem={({ item }) => (
        <TouchableOpacity style={styles.person} onPress={() => start(item)} disabled={opening === item.id}>
          <Image source={{ uri: item.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.name)}&background=1F7A5A&color=fff` }} style={styles.avatar} />
          <View style={{ flex: 1 }}><Text style={styles.name}>{item.name}</Text>{item.bio && <Text style={styles.bio} numberOfLines={1}>{item.bio}</Text>}</View>
          {opening === item.id ? <ActivityIndicator color={Colors.primary} /> : <Ionicons name="chatbubble-outline" size={20} color={Colors.primary} />}
        </TouchableOpacity>
      )} ListEmptyComponent={!loading && query.length >= 2 ? <Text style={styles.empty}>No users found.</Text> : null} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background }, header: { padding: Spacing.base, gap: 4 }, title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold, color: Colors.text.primary }, sub: { color: Colors.text.secondary, fontSize: FontSize.sm },
  search: { marginHorizontal: Spacing.base, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, paddingHorizontal: 14 }, input: { flex: 1, color: Colors.text.primary, fontSize: FontSize.base, paddingVertical: 14 },
  list: { padding: Spacing.base, gap: 8 }, person: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: 13 }, avatar: { width: 46, height: 46, borderRadius: 23 }, name: { color: Colors.text.primary, fontSize: FontSize.base, fontWeight: FontWeight.semibold }, bio: { color: Colors.text.tertiary, fontSize: FontSize.xs, marginTop: 2 }, empty: { textAlign: 'center', color: Colors.text.tertiary, marginTop: 30 },
});
