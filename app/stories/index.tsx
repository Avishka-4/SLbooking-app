import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ScrollView,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { StoryCard } from '../../src/components/StoryCard';
import { EmptyState } from '../../src/components/EmptyState';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../src/lib/theme';
import { STORY_CATEGORIES } from '../../src/lib/constants';
import type { Story } from '../../src/lib/types';

export default function StoriesScreen() {
  const { published } = useLocalSearchParams<{ published?: string | string[] }>();
  const { user } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [category, setCategory] = useState('');
  const [loadError, setLoadError] = useState('');
  const handledPublishedId = useRef<string | null>(null);

  const openComposer = () => {
    void Haptics.selectionAsync();
    if (user) router.push('/stories/create');
    else router.push('/(auth)/login');
  };

  const load = useCallback(async (categoryOverride?: string) => {
    const requestedCategory = categoryOverride === undefined ? category : categoryOverride;
    setLoadError('');
    try {
      const data = await api.stories.getAll({
        category: requestedCategory || undefined,
        limit: 30,
        offset: 0,
      });
      if (user && data.length) {
        try {
          const votes = await api.stories.getMyVotes(data.map((story) => story.id));
          setStories(data.map((story) => ({ ...story, user_vote: votes[story.id] || null })));
        } catch {
          // Story browsing is public, so a vote-state failure must not hide the feed.
          setStories(data);
        }
      } else {
        setStories(data);
      }
    } catch (error: any) {
      setStories([]);
      setLoadError(error?.message || 'Please check your connection and try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [category, user]);

  // Refresh when returning from the composer so a newly published story is
  // visible immediately without requiring a manual pull-to-refresh.
  useFocusEffect(useCallback(() => {
    const publishedId = Array.isArray(published) ? published[0] : published;
    const isNewPublication = Boolean(
      publishedId && handledPublishedId.current !== publishedId,
    );

    if (isNewPublication) {
      handledPublishedId.current = publishedId || null;
      setCategory('');
    }
    setLoading(true);
    void load(isNewPublication ? '' : undefined);
  }, [load, published]));

  const handleVote = async (id: string, vote: 'up' | 'down') => {
    setStories((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const wasUp = s.user_vote === 'up';
        const wasDown = s.user_vote === 'down';
        return {
          ...s,
          upvotes: vote === 'up' ? s.upvotes + (wasUp ? -1 : 1) : s.upvotes - (wasUp ? 1 : 0),
          downvotes: vote === 'down' ? s.downvotes + (wasDown ? -1 : 1) : s.downvotes - (wasDown ? 1 : 0),
          user_vote: s.user_vote === vote ? null : vote,
        };
      })
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Community Stories</Text>
          <Text style={styles.sub}>{user ? 'Share & discover experiences' : 'Browse freely without signing in'}</Text>
        </View>
        <TouchableOpacity
          style={styles.writeBtn}
          onPress={openComposer}
        >
          <Ionicons name="create-outline" size={18} color="#fff" />
          <Text style={styles.writeBtnText}>Post Blog</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.composerCard}
        onPress={openComposer}
        activeOpacity={0.86}
        accessibilityRole="button"
        accessibilityLabel={user ? 'Create a new community blog' : 'Sign in to create a community blog'}
      >
        <View style={styles.composerIcon}>
          <Ionicons name="create-outline" size={21} color={Colors.primary} />
        </View>
        <View style={styles.composerCopy}>
          <Text style={styles.composerTitle}>{user ? 'Share your experience' : 'Have a story to share?'}</Text>
          <Text style={styles.composerText}>{user ? 'Write a blog with up to five images or videos.' : 'Sign in to publish your own community blog.'}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.primary} />
      </TouchableOpacity>

      {/* Category filter */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.catRow}
      >
        <TouchableOpacity
          style={[styles.catChip, !category && styles.catChipActive]}
          onPress={() => setCategory('')}
        >
          <Text style={[styles.catText, !category && styles.catTextActive]}>All</Text>
        </TouchableOpacity>
        {STORY_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.catChip, category === cat && styles.catChipActive]}
            onPress={() => setCategory(category === cat ? '' : cat)}
          >
            <Text style={[styles.catText, category === cat && styles.catTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <LoadingSpinner fullScreen />
      ) : (
        <FlatList
          style={styles.feed}
          data={stories}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <StoryCard story={item} onVote={handleVote} />
          )}
          ListEmptyComponent={
            <EmptyState
              icon={loadError ? 'cloud-offline-outline' : 'newspaper-outline'}
              title={loadError ? 'Could not load stories' : 'No stories yet'}
              description={loadError || 'Be the first to share a story with the community'}
              actionLabel={loadError ? 'Try Again' : (user ? 'Post Blog' : 'Sign in to post')}
              onAction={loadError
                ? () => {
                  setLoading(true);
                  void load();
                }
                : openComposer}
            />
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load(); }} tintColor={Colors.primary} />
          }
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
  },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold, color: Colors.text.primary },
  sub: { fontSize: FontSize.sm, color: Colors.text.secondary, marginTop: 2 },
  writeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full, paddingHorizontal: 16, paddingVertical: 9,
  },
  writeBtnText: { fontSize: FontSize.sm, color: '#fff', fontWeight: FontWeight.semibold },
  composerCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    marginHorizontal: Spacing.base, marginBottom: Spacing.md,
    padding: Spacing.md, borderRadius: Radius.xl,
    backgroundColor: Colors.primaryLighter,
    borderWidth: 1, borderColor: Colors.primaryLight,
  },
  composerIcon: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.surface,
  },
  composerCopy: { flex: 1 },
  composerTitle: { fontSize: FontSize.sm, color: Colors.text.primary, fontWeight: FontWeight.bold },
  composerText: { fontSize: FontSize.xs, color: Colors.text.secondary, lineHeight: 17, marginTop: 2 },
  categoryScroll: { flexGrow: 0, flexShrink: 0 },
  catRow: { paddingHorizontal: Spacing.base, gap: 8, paddingBottom: Spacing.md },
  catChip: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: Radius.full, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  catChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catText: { fontSize: FontSize.sm, color: Colors.text.secondary, fontWeight: FontWeight.medium },
  catTextActive: { color: '#fff' },
  feed: { flex: 1 },
  list: { paddingHorizontal: Spacing.base, paddingBottom: 80 },
});
