import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Keyboard, Platform, ActivityIndicator,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { useAuth } from '../../src/context/AuthContext';
import { MessageBubble } from '../../src/components/MessageBubble';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import { resolveMediaUrl } from '../../src/lib/config';
import type { Message, Conversation } from '../../src/lib/types';

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [lastMessageTime, setLastMessageTime] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const loadMessages = useCallback(async (since?: string) => {
    if (!id) return;
    try {
      const msgs = await api.conversations.getMessages(id, since || undefined);
      if (since) {
        if (msgs.length > 0) {
          setMessages((prev) => {
            const existingIds = new Set(prev.map((m) => m.id));
            const newMsgs = msgs.filter((m) => !existingIds.has(m.id));
            return [...prev, ...newMsgs];
          });
          setLastMessageTime(msgs[msgs.length - 1].created_at);
        }
      } else {
        setMessages(msgs);
        if (msgs.length > 0) setLastMessageTime(msgs[msgs.length - 1].created_at);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadConversation = useCallback(async () => {
    try {
      const convs = await api.conversations.getAll();
      const found = convs.find((c) => c.id === id);
      if (found) setConversation(found);
    } catch {}
  }, [id]);

  useEffect(() => {
    loadMessages();
    loadConversation();
  }, [loadMessages, loadConversation]);

  useEffect(() => {
    const interval = setInterval(() => {
      loadMessages(lastMessageTime || undefined);
    }, 4000);
    return () => clearInterval(interval);
  }, [loadMessages, lastMessageTime]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages.length]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSubscription = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    });
    const hideSubscription = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const handleSend = async () => {
    if (!body.trim() || !id) return;
    const msgBody = body.trim();
    setBody('');
    setSending(true);
    try {
      const msg = await api.conversations.sendMessage(id, msgBody);
      setMessages((prev) => [...prev, msg]);
      flatListRef.current?.scrollToEnd({ animated: true });
    } catch {
      setBody(msgBody);
      Toast.show({ type: 'error', text1: 'Failed to send message' });
    } finally {
      setSending(false);
    }
  };

  const handleAttachment = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    const type = asset.mimeType || 'image/jpeg';
    if (!['image/jpeg', 'image/png'].includes(type) || (asset.fileSize && asset.fileSize > 10 * 1024 * 1024)) {
      Toast.show({ type: 'error', text1: 'Choose a JPG or PNG image up to 10 MB.' });
      return;
    }
    setUploading(true);
    try {
      const publicUrl = await api.upload.message({ uri: asset.uri, name: asset.fileName || 'message.jpg', type, size: asset.fileSize });
      const msg = await api.conversations.sendMessage(id!, '', publicUrl);
      setMessages((prev) => [...prev, msg]);
      flatListRef.current?.scrollToEnd({ animated: true });
    } catch {
      Toast.show({ type: 'error', text1: 'Failed to send image' });
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  const otherName = conversation?.other_user_name || 'User';
  const otherAvatar = resolveMediaUrl(conversation?.other_user_avatar);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Custom Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.text.primary} />
        </TouchableOpacity>
        <Image
          source={{ uri: otherAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(otherName)}&background=10b981&color=fff` }}
          style={styles.headerAvatar}
          contentFit="cover"
        />
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{otherName}</Text>
          {conversation?.listing_title && (
            <Text style={styles.headerListing} numberOfLines={1}>
              Re: {conversation.listing_title}
            </Text>
          )}
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoider}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              isMine={item.sender_id === user?.id}
              fallbackAvatar={otherAvatar}
              fallbackName={otherName}
            />
          )}
          contentContainerStyle={styles.messagesList}
          style={styles.messages}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Ionicons name="chatbubbles-outline" size={48} color={Colors.text.tertiary} />
              <Text style={styles.emptyChatText}>Start the conversation!</Text>
            </View>
          }
        />

        {/* Input Bar */}
        <View
          style={[
            styles.inputBar,
            { paddingBottom: keyboardVisible ? 10 : Math.max(insets.bottom, 12) },
          ]}
        >
          <TouchableOpacity style={styles.attachBtn} onPress={handleAttachment} disabled={uploading}>
            {uploading ? (
              <ActivityIndicator size="small" color={Colors.primary} />
            ) : (
              <Ionicons name="image-outline" size={22} color={Colors.primary} />
            )}
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={body}
            onChangeText={setBody}
            placeholder="Type a message..."
            placeholderTextColor={Colors.text.tertiary}
            multiline
            maxLength={2000}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!body.trim() || sending) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!body.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={18} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  keyboardAvoider: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: Spacing.base, paddingVertical: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    ...Shadow.sm,
  },
  backBtn: { padding: 4 },
  headerAvatar: { width: 42, height: 42, borderRadius: 21 },
  headerInfo: { flex: 1 },
  headerName: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary },
  headerListing: { fontSize: FontSize.xs, color: Colors.primary, marginTop: 1 },

  messages: { flex: 1 },
  messagesList: { paddingVertical: Spacing.md, gap: 6, flexGrow: 1 },
  emptyChat: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 60, gap: 12 },
  emptyChatText: { fontSize: FontSize.base, color: Colors.text.tertiary },

  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm,
    paddingHorizontal: Spacing.base, paddingTop: 10,
    backgroundColor: Colors.surface,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  attachBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: Colors.primaryLighter,
    alignItems: 'center', justifyContent: 'center',
  },
  input: {
    flex: 1,
    maxHeight: 120,
    borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10,
    fontSize: FontSize.base, color: Colors.text.primary,
    backgroundColor: Colors.background,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: Colors.text.tertiary },
});
