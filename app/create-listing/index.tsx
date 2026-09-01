import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../src/context/AuthContext';
import { AnimatedIconGlow } from '../../src/components/AnimatedIconGlow';
import { CATEGORY_LABELS, type SupportedCategory } from '../../src/lib/config';
import { Colors, FontSize, FontWeight, Radius, Shadow, Spacing } from '../../src/lib/theme';

const VISUALS: Record<SupportedCategory, { icon: keyof typeof Ionicons.glyphMap; colors: [string, string]; copy: string }> = {
  repair: { icon: 'construct-outline', colors: ['#1F7A5A', '#165B46'], copy: 'Plumbing, electrical, AC, appliances and more' },
  lifestyle: { icon: 'sparkles-outline', colors: ['#2E8B68', '#1F6B50'], copy: 'Photography, events, wellness and home services' },
  business: { icon: 'briefcase-outline', colors: ['#35745E', '#245743'], copy: 'Businesses, franchises and commercial opportunities' },
  land: { icon: 'map-outline', colors: ['#5B7F4A', '#42623A'], copy: 'Residential, agricultural and commercial lands' },
};

const CATEGORY_GROUPS: Array<{
  title: string;
  subtitle: string;
  categories: SupportedCategory[];
}> = [
  { title: 'Services', subtitle: 'Repair and lifestyle services', categories: ['repair', 'lifestyle'] },
  { title: 'Market', subtitle: 'Businesses and lands', categories: ['business', 'land'] },
];

export default function ChooseListingCategoryScreen() {
  const { user } = useAuth();
  if (!user) {
    return <SafeAreaView style={styles.center}><Text style={styles.title}>Sign in to post a listing</Text><TouchableOpacity style={styles.signIn} onPress={() => router.replace('/(auth)/login')}><Text style={styles.signInText}>Sign In</Text></TouchableOpacity></SafeAreaView>;
  }
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}><Text style={styles.eyebrow}>CREATE A LISTING</Text><Text style={styles.title}>What would you like to list?</Text><Text style={styles.subtitle}>Choose from Services or Market, then add your details and photos.</Text></View>
        <View style={styles.groups}>
          {CATEGORY_GROUPS.map((group) => (
            <View key={group.title} style={styles.group}>
              <Text style={styles.groupTitle}>{group.title}</Text>
              <Text style={styles.groupSubtitle}>{group.subtitle}</Text>
              <View style={styles.grid}>
                {group.categories.map((category) => {
                  const visual = VISUALS[category];
                  return (
                    <TouchableOpacity key={category} style={[styles.card, Shadow.sm]} onPress={() => router.push(`/create-listing/${category}`)} activeOpacity={0.86}>
                      <AnimatedIconGlow size={50} borderRadius={16}>
                        <LinearGradient colors={visual.colors} style={styles.icon}>
                          <Ionicons name={visual.icon} size={27} color="#fff" />
                        </LinearGradient>
                      </AnimatedIconGlow>
                      <Text style={styles.cardTitle}>{CATEGORY_LABELS[category]}</Text>
                      <Text style={styles.cardCopy}>{visual.copy}</Text>
                      <Ionicons name="arrow-forward-circle" size={22} color={Colors.primary} />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background }, center: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16, backgroundColor: Colors.background },
  scroll: { padding: Spacing.base, paddingBottom: Spacing['3xl'] },
  header: { paddingVertical: Spacing.xl, gap: 6 }, eyebrow: { color: Colors.primary, fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1.2 },
  title: { fontSize: FontSize['2xl'], color: Colors.text.primary, fontWeight: FontWeight.extrabold },
  subtitle: { color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 20 },
  groups: { gap: Spacing.xl },
  group: { gap: 4 },
  groupTitle: { fontSize: FontSize.lg, color: Colors.primaryDarker, fontWeight: FontWeight.bold },
  groupSubtitle: { fontSize: FontSize.xs, color: Colors.text.secondary, marginBottom: Spacing.sm },
  grid: { flexDirection: 'row', gap: 12 },
  card: { flex: 1, minHeight: 180, backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: 15, gap: 8 },
  icon: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' }, cardTitle: { color: Colors.text.primary, fontSize: FontSize.md, fontWeight: FontWeight.bold },
  cardCopy: { flex: 1, color: Colors.text.secondary, fontSize: FontSize.xs, lineHeight: 17 }, signIn: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingHorizontal: 24, paddingVertical: 13 }, signInText: { color: '#fff', fontWeight: FontWeight.bold },
});
