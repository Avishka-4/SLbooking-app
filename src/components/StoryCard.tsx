import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Radius, FontSize, FontWeight, Shadow, Spacing } from '../lib/theme';
import type { Story } from '../lib/types';
import { api } from '../lib/mobileApi';
import { useAuth } from '../context/AuthContext';
import { formatDistanceToNow } from 'date-fns';

interface StoryCardProps {
  story: Story;
  onVote?: (id: string, vote: 'up' | 'down') => void;
}

export function StoryCard({ story, onVote }: StoryCardProps) {
  const { user } = useAuth();
  const imageUrl = story.media_urls?.[0]?.url;
  const createdAt = new Date(story.created_at);
  const timeAgo = Number.isNaN(createdAt.getTime())
    ? 'Recently'
    : formatDistanceToNow(createdAt, { addSuffix: true });

  const handleVote = async (vote: 'up' | 'down') => {
    if (!user) { router.push('/(auth)/login'); return; }
    onVote?.(story.id, vote);
    try { await api.stories.vote(story.id, vote); } catch {}
  };

  return (
    <TouchableOpacity
      style={[styles.card, Shadow.sm]}
      onPress={() => router.push(`/stories/${story.id}`)}
      activeOpacity={0.9}
    >
      {imageUrl && (
        <Image source={{ uri: imageUrl }} style={styles.image} contentFit="cover" transition={200} />
      )}
      <View style={styles.content}>
        <View style={styles.header}>
          <Image
            source={{ uri: story.author_avatar || 'https://via.placeholder.com/36' }}
            style={styles.avatar}
            contentFit="cover"
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.author}>{story.author_name}</Text>
            <Text style={styles.time}>{timeAgo}</Text>
          </View>
          <View style={styles.categoryChip}>
            <Text style={styles.categoryText}>{story.category}</Text>
          </View>
        </View>
        <Text style={styles.title} numberOfLines={2}>{story.title}</Text>
        <Text style={styles.desc} numberOfLines={3}>{story.description}</Text>
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.voteBtn}
            onPress={(event) => {
              event.stopPropagation();
              handleVote('up');
            }}
          >
            <Ionicons
              name={story.user_vote === 'up' ? 'arrow-up-circle' : 'arrow-up-circle-outline'}
              size={20}
              color={story.user_vote === 'up' ? Colors.primary : Colors.text.tertiary}
            />
            <Text style={[styles.voteCount, story.user_vote === 'up' && styles.voteActive]}>
              {story.upvotes}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.voteBtn}
            onPress={(event) => {
              event.stopPropagation();
              handleVote('down');
            }}
          >
            <Ionicons
              name={story.user_vote === 'down' ? 'arrow-down-circle' : 'arrow-down-circle-outline'}
              size={20}
              color={story.user_vote === 'down' ? Colors.destructive : Colors.text.tertiary}
            />
            <Text style={[styles.voteCount, story.user_vote === 'down' && styles.voteDown]}>
              {story.downvotes}
            </Text>
          </TouchableOpacity>
          <View style={styles.readMoreWrap}>
            <Text style={styles.readMore}>Read more</Text>
            <Ionicons name="chevron-forward" size={14} color={Colors.primary} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  image: { width: '100%', height: 160 },
  content: { padding: Spacing.base, gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  author: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  time: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  categoryChip: {
    backgroundColor: Colors.primaryLighter,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: Radius.full,
  },
  categoryText: { fontSize: 10, color: Colors.primaryDarker, fontWeight: FontWeight.semibold },
  title: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.text.primary },
  desc: { fontSize: FontSize.sm, color: Colors.text.secondary, lineHeight: 20 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: Spacing.base },
  voteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  voteCount: { fontSize: FontSize.sm, color: Colors.text.tertiary, fontWeight: FontWeight.medium },
  voteActive: { color: Colors.primary },
  voteDown: { color: Colors.destructive },
  readMoreWrap: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 1 },
  readMore: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
});
