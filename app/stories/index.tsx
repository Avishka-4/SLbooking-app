import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { StoryCard } from '../../src/components/StoryCard';
import { EmptyState } from '../../src/components/EmptyState';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../src/lib/theme';
import { STORY_CATEGORIES } from '../../src/lib/constants';
import type { Story } from '../../src/lib/types';

export default function StoriesScreen() {
  const { user } = useAuth();
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [category, setCategory] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await api.stories.getAll({ category: category || undefined, limit: 30 });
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
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [category, user]);

  useEffect(() => { setLoading(true); load(); }, [load]);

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
          onPress={() => user ? router.push('/stories/create') : router.push('/(auth)/login')}
        >
          <Ionicons name="create-outline" size={18} color="#fff" />
          <Text style={styles.writeBtnText}>Write</Text>
        </TouchableOpacity>
      </View>

      {/* Category filter */}
      <ScrollView
        horizontal showsHorizontalScrollIndicator={false}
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
          data={stories}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <StoryCard story={item} onVote={handleVote} />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="newspaper-outline"
              title="No stories yet"
              description="Be the first to share a story with the community"
              actionLabel={user ? 'Write a Story' : 'Sign in to write'}
              onAction={() => user ? router.push('/stories/create') : router.push('/(auth)/login')}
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
  catRow: { paddingHorizontal: Spacing.base, gap: 8, paddingBottom: Spacing.md },
  catChip: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: Radius.full, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  catChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catText: { fontSize: FontSize.sm, color: Colors.text.secondary, fontWeight: FontWeight.medium },
  catTextActive: { color: '#fff' },
  list: { paddingHorizontal: Spacing.base, paddingBottom: 80 },
});
