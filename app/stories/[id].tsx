import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { ImageCarousel } from '../../src/components/ImageCarousel';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { Story } from '../../src/lib/types';
import { format } from 'date-fns';
import { useVideoPlayer, VideoView } from 'expo-video';

function StoryVideo({ url }: { url: string }) {
  const player = useVideoPlayer(url);
  return <VideoView player={player} style={styles.video} nativeControls contentFit="contain" />;
}

export default function StoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [story, setStory] = useState<Story | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    api.stories.getAll({ limit: 50 })
      .then((stories) => setStory(stories.find((s) => s.id === id) || null))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner fullScreen />;
  if (!story) return null;

  const images = story.media_urls?.filter((m) => m.type === 'image').map((m) => m.url) || [];
  const videos = story.media_urls?.filter((m) => m.type === 'video').map((m) => m.url) || [];

  const handleVote = async (vote: 'up' | 'down') => {
    if (!user) { router.push('/(auth)/login'); return; }
    setStory((prev) => {
      if (!prev) return prev;
      const wasUp = prev.user_vote === 'up';
      const wasDown = prev.user_vote === 'down';
      return {
        ...prev,
        upvotes: vote === 'up' ? prev.upvotes + (wasUp ? -1 : 1) : prev.upvotes - (wasUp ? 1 : 0),
        downvotes: vote === 'down' ? prev.downvotes + (wasDown ? -1 : 1) : prev.downvotes - (wasDown ? 1 : 0),
        user_vote: prev.user_vote === vote ? null : vote,
      };
    });
    try { await api.stories.vote(id!, vote); } catch {}
  };

  const handleDelete = () => {
    Alert.alert('Delete Story', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await api.stories.delete(story.id);
            Toast.show({ type: 'success', text1: 'Story deleted' });
            router.back();
          } catch {
            Toast.show({ type: 'error', text1: 'Could not delete' });
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {images.length > 0 && <ImageCarousel images={images} height={260} />}

        <View style={styles.content}>
          {/* Category */}
          <View style={styles.categoryChip}>
            <Text style={styles.categoryText}>{story.category}</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>{story.title}</Text>

          {/* Author */}
          <View style={styles.authorRow}>
            <Image
              source={{ uri: story.author_avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(story.author_name)}&background=10b981&color=fff` }}
              style={styles.avatar}
              contentFit="cover"
            />
            <View>
              <Text style={styles.authorName}>{story.author_name}</Text>
              <Text style={styles.date}>{format(new Date(story.created_at), 'MMMM d, yyyy')}</Text>
            </View>
            {user?.id === story.user_id && (
              <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                <Ionicons name="trash-outline" size={18} color={Colors.destructive} />
              </TouchableOpacity>
            )}
          </View>

          {/* Body */}
          <Text style={styles.body}>{story.description}</Text>

          {videos.map((url) => <StoryVideo key={url} url={url} />)}

          {/* Voting */}
          <View style={[styles.votingCard, Shadow.sm]}>
            <Text style={styles.votingTitle}>Was this helpful?</Text>
            <View style={styles.voteRow}>
              <TouchableOpacity
                style={[styles.voteBtn, story.user_vote === 'up' && styles.voteBtnActive]}
                onPress={() => handleVote('up')}
              >
                <Ionicons
                  name="arrow-up-circle"
                  size={28}
                  color={story.user_vote === 'up' ? Colors.primary : Colors.text.tertiary}
                />
                <Text style={[styles.voteCount, story.user_vote === 'up' && styles.voteActive]}>
                  {story.upvotes} Helpful
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.voteBtn, story.user_vote === 'down' && styles.voteBtnDown]}
                onPress={() => handleVote('down')}
              >
                <Ionicons
                  name="arrow-down-circle"
                  size={28}
                  color={story.user_vote === 'down' ? Colors.destructive : Colors.text.tertiary}
                />
                <Text style={[styles.voteCount, story.user_vote === 'down' && styles.voteDown]}>
                  {story.downvotes} Not helpful
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, gap: Spacing.md },
  categoryChip: {
    backgroundColor: Colors.primaryLighter, borderRadius: Radius.full,
    paddingHorizontal: 12, paddingVertical: 5, alignSelf: 'flex-start',
  },
  categoryText: { fontSize: FontSize.xs, color: Colors.primaryDarker, fontWeight: FontWeight.bold },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold, color: Colors.text.primary, lineHeight: 32 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  authorName: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  date: { fontSize: FontSize.xs, color: Colors.text.tertiary, marginTop: 2 },
  deleteBtn: {
    marginLeft: 'auto', width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.destructiveLight, alignItems: 'center', justifyContent: 'center',
  },
  body: { fontSize: FontSize.base, color: Colors.text.secondary, lineHeight: 26 },
  video: { width: '100%', height: 220, borderRadius: Radius.lg, backgroundColor: '#0B1511' },
  votingCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, gap: Spacing.md,
  },
  votingTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary, textAlign: 'center' },
  voteRow: { flexDirection: 'row', gap: Spacing.md, justifyContent: 'center' },
  voteBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center',
    borderRadius: Radius.lg, paddingVertical: 12,
    backgroundColor: Colors.background,
  },
  voteBtnActive: { backgroundColor: Colors.primaryLighter },
  voteBtnDown: { backgroundColor: Colors.destructiveLight },
  voteCount: { fontSize: FontSize.sm, color: Colors.text.tertiary, fontWeight: FontWeight.medium },
  voteActive: { color: Colors.primary },
  voteDown: { color: Colors.destructive },
});
