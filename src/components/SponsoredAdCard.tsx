import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Animated } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Colors, FontSize, FontWeight, Radius, Shadow, Spacing } from '../lib/theme';
import type { SponsoredAd } from '../lib/types';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

export function SponsoredAdCard({ ad }: { ad: SponsoredAd }) {
  const [imageFailed, setImageFailed] = useState(false);
  const pressScale = useRef(new Animated.Value(1)).current;

  const animatePress = (toValue: number) => {
    Animated.spring(pressScale, {
      toValue,
      useNativeDriver: true,
      speed: 32,
      bounciness: 4,
    }).start();
  };

  const open = async () => {
    if (ad.link && /^https?:\/\//i.test(ad.link) && await Linking.canOpenURL(ad.link)) {
      Haptics.selectionAsync();
      await Linking.openURL(ad.link);
    }
  };
  return (
    <AnimatedTouchableOpacity
      style={[styles.card, Shadow.sm, { transform: [{ scale: pressScale }] }]}
      onPress={open}
      onPressIn={() => ad.link && animatePress(0.97)}
      onPressOut={() => animatePress(1)}
      activeOpacity={ad.link ? 0.96 : 1}
      accessibilityRole={ad.link ? 'link' : undefined}
      accessibilityLabel={ad.link ? `${ad.headline}, sponsored advertisement` : undefined}
    >
      <View style={styles.media}>
        {!imageFailed && ad.image_url ? <Image source={{ uri: ad.image_url }} style={StyleSheet.absoluteFill} contentFit="cover" onError={() => setImageFailed(true)} /> : <View style={styles.fallback}><Ionicons name="megaphone-outline" size={30} color={Colors.accent} /></View>}
        <View style={styles.badge}><Text style={styles.badgeText}>SPONSORED</Text></View>
      </View>
      <View style={styles.content}>
        <Text style={styles.advertiser} numberOfLines={1}>{ad.advertiser_name}</Text>
        <Text style={styles.title} numberOfLines={2}>{ad.headline}</Text>
        {!!ad.description && <Text style={styles.description} numberOfLines={2}>{ad.description}</Text>}
        {!!ad.link && <View style={styles.cta}><Text style={styles.ctaText}>{ad.cta_text || 'Learn More'}</Text><Ionicons name="arrow-forward" size={13} color={Colors.primary} /></View>}
      </View>
    </AnimatedTouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, overflow: 'hidden', marginBottom: Spacing.md, borderWidth: 1, borderColor: 'rgba(199,164,90,0.35)' },
  media: { height: 140, backgroundColor: Colors.primaryDarker }, fallback: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(18,61,50,0.86)', borderRadius: Radius.full, paddingHorizontal: 7, paddingVertical: 3 }, badgeText: { color: '#fff', fontSize: 8, fontWeight: FontWeight.bold, letterSpacing: 0.7 },
  content: { padding: 10, gap: 3 }, advertiser: { color: Colors.accent, fontSize: 10, fontWeight: FontWeight.bold, textTransform: 'uppercase' }, title: { color: Colors.text.primary, fontSize: FontSize.sm, fontWeight: FontWeight.bold },
  description: { color: Colors.text.secondary, fontSize: FontSize.xs, lineHeight: 16 }, cta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 }, ctaText: { color: Colors.primary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold },
});
