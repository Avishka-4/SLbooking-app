import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { EmptyState } from '../../src/components/EmptyState';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import { resolveMediaUrl } from '../../src/lib/config';
import type { Conversation } from '../../src/lib/types';
import { formatDistanceToNow } from 'date-fns';

export default function MessagesScreen() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const data = await api.conversations.getAll();
      setConversations(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    load();
    const interval = setInterval(load, 8000);
    return () => clearInterval(interval);
  }, [load]);

  if (!user) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState
          icon="chatbubbles-outline"
          title="Sign in to view messages"
          description="Your conversations will appear here"
          actionLabel="Sign In"
          onAction={() => router.push('/(auth)/login')}
        />
      </SafeAreaView>
    );
  }

  if (loading) return <LoadingSpinner fullScreen message="Loading conversations..." />;

  const renderItem = ({ item }: { item: Conversation }) => {
    const timeAgo = item.last_message_at
      ? formatDistanceToNow(new Date(item.last_message_at), { addSuffix: true })
      : '';
    const hasUnread = item.unread_count > 0;
    const avatarUrl = resolveMediaUrl(item.other_user_avatar)
      || `https://ui-avatars.com/api/?name=${encodeURIComponent(item.other_user_name)}&background=10b981&color=fff`;

    return (
      <TouchableOpacity
        style={[styles.item, Shadow.sm]}
        onPress={() => router.push(`/conversation/${item.id}`)}
        activeOpacity={0.85}
      >
        <View style={styles.avatarWrap}>
          <Image
            source={{ uri: avatarUrl }}
            style={styles.avatar}
            contentFit="cover"
          />
          {hasUnread && <View style={styles.onlineDot} />}
        </View>
        <View style={styles.itemContent}>
          <View style={styles.itemTop}>
            <Text style={[styles.name, hasUnread && styles.nameBold]}>{item.other_user_name}</Text>
            <Text style={styles.time}>{timeAgo}</Text>
          </View>
          {item.listing_title && (
            <Text style={styles.listingLabel} numberOfLines={1}>
              <Ionicons name="home-outline" size={11} color={Colors.primary} /> {item.listing_title}
            </Text>
          )}
          <View style={styles.itemBottom}>
            <Text
              style={[styles.lastMsg, hasUnread && styles.lastMsgBold]}
              numberOfLines={1}
            >
              {item.last_message || 'No messages yet'}
            </Text>
            {hasUnread && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.unread_count > 9 ? '9+' : item.unread_count}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Messages</Text>
        <TouchableOpacity style={styles.composeBtn} onPress={() => router.push('/messages/new' as any)}>
          <Ionicons name="create-outline" size={22} color={Colors.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={conversations}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <EmptyState
            icon="chatbubbles-outline"
            title="No conversations yet"
            description="Start chatting by contacting a listing owner"
            actionLabel="Browse Listings"
            onAction={() => router.push('/(tabs)/explore')}
          />
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold, color: Colors.text.primary },
  composeBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: Colors.primaryLighter,
    alignItems: 'center', justifyContent: 'center',
  },
  list: { paddingHorizontal: Spacing.base, paddingTop: Spacing.md, paddingBottom: 80, gap: Spacing.sm },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg, padding: 14,
  },
  avatarWrap: { position: 'relative' },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  onlineDot: {
    position: 'absolute', bottom: 1, right: 1,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: Colors.primary,
    borderWidth: 2, borderColor: Colors.surface,
  },
  itemContent: { flex: 1 },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: FontSize.base, color: Colors.text.primary, fontWeight: FontWeight.medium },
  nameBold: { fontWeight: FontWeight.bold },
  time: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  listingLabel: { fontSize: FontSize.xs, color: Colors.primary, marginTop: 2 },
  itemBottom: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  lastMsg: { flex: 1, fontSize: FontSize.sm, color: Colors.text.tertiary },
  lastMsgBold: { color: Colors.text.primary, fontWeight: FontWeight.medium },
  badge: {
    minWidth: 20, height: 20, borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 5,
  },
  badgeText: { fontSize: 10, color: '#fff', fontWeight: FontWeight.bold },
});
