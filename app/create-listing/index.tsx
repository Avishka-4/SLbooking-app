import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../src/context/AuthContext';
import { SUPPORTED_CATEGORIES, CATEGORY_LABELS, type SupportedCategory } from '../../src/lib/config';
import { Colors, FontSize, FontWeight, Radius, Shadow, Spacing } from '../../src/lib/theme';

const VISUALS: Record<SupportedCategory, { icon: keyof typeof Ionicons.glyphMap; colors: [string, string]; copy: string }> = {
  rental: { icon: 'home-outline', colors: ['#1F7A5A', '#165B46'], copy: 'Homes, rooms, villas and commercial spaces' },
  lifestyle: { icon: 'sparkles-outline', colors: ['#A5566E', '#7D4054'], copy: 'Photography, events, wellness and home services' },
  business: { icon: 'briefcase-outline', colors: ['#315F78', '#24485B'], copy: 'Businesses, franchises and commercial opportunities' },
  land: { icon: 'map-outline', colors: ['#A8752A', '#7E571E'], copy: 'Residential, agricultural and commercial lands' },
};

export default function ChooseListingCategoryScreen() {
  const { user } = useAuth();
  if (!user) {
    return <SafeAreaView style={styles.center}><Text style={styles.title}>Sign in to post a listing</Text><TouchableOpacity style={styles.signIn} onPress={() => router.replace('/(auth)/login')}><Text style={styles.signInText}>Sign In</Text></TouchableOpacity></SafeAreaView>;
  }
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}><Text style={styles.eyebrow}>START SELLING</Text><Text style={styles.title}>What would you like to list?</Text><Text style={styles.subtitle}>Choose a category. You can add details and photos on the next screen.</Text></View>
      <View style={styles.grid}>
        {SUPPORTED_CATEGORIES.map((category) => {
          const visual = VISUALS[category];
          return (
            <TouchableOpacity key={category} style={[styles.card, Shadow.sm]} onPress={() => router.push(`/create-listing/${category}`)} activeOpacity={0.86}>
              <LinearGradient colors={visual.colors} style={styles.icon}><Ionicons name={visual.icon} size={27} color="#fff" /></LinearGradient>
              <Text style={styles.cardTitle}>{CATEGORY_LABELS[category]}</Text>
              <Text style={styles.cardCopy}>{visual.copy}</Text>
              <Ionicons name="arrow-forward-circle" size={22} color={Colors.primary} />
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background, padding: Spacing.base }, center: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: Colors.background },
  header: { paddingVertical: Spacing.xl, gap: 6 }, eyebrow: { color: Colors.primary, fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1.2 },
  title: { fontSize: FontSize['2xl'], color: Colors.text.primary, fontWeight: FontWeight.extrabold, textAlign: 'center' },
  subtitle: { color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 20 }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { width: '48%', minHeight: 190, backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: 15, gap: 8 },
  icon: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, cardTitle: { color: Colors.text.primary, fontSize: FontSize.md, fontWeight: FontWeight.bold },
  cardCopy: { flex: 1, color: Colors.text.secondary, fontSize: FontSize.xs, lineHeight: 17 }, signIn: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingHorizontal: 24, paddingVertical: 13 }, signInText: { color: '#fff', fontWeight: FontWeight.bold },
});
