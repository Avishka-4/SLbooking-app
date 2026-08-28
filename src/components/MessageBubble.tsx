import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, FontSize, FontWeight, Spacing } from '../lib/theme';
import { resolveMediaUrl } from '../lib/config';
import type { Message } from '../lib/types';
import { format } from 'date-fns';

interface MessageBubbleProps {
  message: Message;
  isMine: boolean;
  fallbackAvatar?: string | null;
  fallbackName?: string | null;
}

export function MessageBubble({ message, isMine, fallbackAvatar, fallbackName }: MessageBubbleProps) {
  const time = format(new Date(message.created_at), 'HH:mm');
  const senderName = message.sender_name || fallbackName || 'User';
  const senderAvatar = resolveMediaUrl(message.sender_avatar)
    || resolveMediaUrl(fallbackAvatar)
    || `https://ui-avatars.com/api/?name=${encodeURIComponent(senderName)}&background=10b981&color=fff`;
  const attachmentUrl = resolveMediaUrl(message.attachment_url);

  return (
    <View style={[styles.wrapper, isMine && styles.wrapperMine]}>
      {!isMine && (
        <Image
          source={{ uri: senderAvatar }}
          style={styles.avatar}
          contentFit="cover"
        />
      )}
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
        {attachmentUrl && (
          <Image
            source={{ uri: attachmentUrl }}
            style={styles.attachment}
            contentFit="cover"
          />
        )}
        {message.body ? (
          <Text style={[styles.text, isMine && styles.textMine]}>{message.body}</Text>
        ) : null}
        <View style={styles.meta}>
          <Text style={[styles.time, isMine && styles.timeMine]}>{time}</Text>
          {isMine && (
            <Ionicons
              name={message.read_at ? 'checkmark-done' : 'checkmark'}
              size={13}
              color={message.read_at ? '#a5f3fc' : 'rgba(255,255,255,0.6)'}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginVertical: 2,
    paddingHorizontal: Spacing.base,
  },
  wrapperMine: { flexDirection: 'row-reverse' },
  avatar: { width: 28, height: 28, borderRadius: 14, marginBottom: 4 },
  bubble: {
    maxWidth: '75%',
    borderRadius: Radius.lg,
    padding: 10,
    paddingBottom: 6,
  },
  bubbleOther: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  bubbleMine: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  attachment: {
    width: 200,
    height: 150,
    borderRadius: Radius.md,
    marginBottom: 6,
  },
  text: { fontSize: FontSize.base, color: Colors.text.primary, lineHeight: 20 },
  textMine: { color: '#fff' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3, alignSelf: 'flex-end' },
  time: { fontSize: 10, color: Colors.text.tertiary },
  timeMine: { color: 'rgba(255,255,255,0.7)' },
});
