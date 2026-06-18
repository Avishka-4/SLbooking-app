import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../src/lib/theme';

const FAQS = [
  { q: 'How do I create a listing?', a: 'Tap the "+" button in the top right of the Explore screen, or go to your Profile and tap "My Listings". Choose a category and fill in your listing details.' },
  { q: 'Is it free to post a listing?', a: 'Yes! Basic listings are completely free. You can boost visibility with our ad packages if you want more exposure.' },
  { q: 'How do I contact a seller?', a: 'Open any listing and tap "Contact Owner" at the bottom. This will start a conversation in our messaging system.' },
  { q: 'How do payments work for ads?', a: 'Choose a package, complete your payment via bank transfer, and upload your payment slip. Our team verifies and activates your ad within 24 hours.' },
  { q: 'Can I edit or delete my listing?', a: 'Yes! Go to My Listings in your profile, find the listing and tap the edit or delete button.' },
  { q: 'How long does a listing stay active?', a: 'Listings are active based on the package purchased. Basic listings stay active for 30 days and can be renewed.' },
  { q: 'How do I verify my email?', a: 'After registration, we send a 6-digit code to your email. Go to Settings > Verify Email to enter the code.' },
  { q: 'Is SLbooking available across all of Sri Lanka?', a: 'Yes! We cover all 25 districts of Sri Lanka. You can filter listings by district to find what you need locally.' },
  { q: 'How do tutoring subscriptions work?', a: 'Browse tutoring listings, contact the tutor, agree on terms, and create a subscription. Track your subscription in Profile > Tutoring Plans.' },
  { q: 'What categories are available?', a: 'We have 6 categories: Rentals, Businesses, Lands, Vehicles, Lifestyle Services, and Tutoring.' },
];

export default function FAQsScreen() {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <Ionicons name="help-circle" size={32} color={Colors.primary} />
          </View>
          <Text style={styles.heroTitle}>Frequently Asked Questions</Text>
          <Text style={styles.heroSub}>Find answers to common questions about SLbooking</Text>
        </View>

        <View style={styles.list}>
          {FAQS.map((faq, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.item, Shadow.sm, expanded === i && styles.itemExpanded]}
              onPress={() => setExpanded(expanded === i ? null : i)}
              activeOpacity={0.85}
            >
              <View style={styles.question}>
                <Text style={styles.questionText}>{faq.q}</Text>
                <Ionicons
                  name={expanded === i ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={expanded === i ? Colors.primary : Colors.text.tertiary}
                />
              </View>
              {expanded === i && (
                <Text style={styles.answer}>{faq.a}</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.footer}>
          <Ionicons name="headset-outline" size={24} color={Colors.primary} />
          <Text style={styles.footerText}>Still have questions?</Text>
          <Text style={styles.footerSub}>Contact our support team for personalized help</Text>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.base },
  hero: { alignItems: 'center', gap: 8, paddingVertical: Spacing.xl },
  heroIcon: {
    width: 68, height: 68, borderRadius: 34,
    backgroundColor: Colors.primaryLighter, alignItems: 'center', justifyContent: 'center',
  },
  heroTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.text.primary, textAlign: 'center' },
  heroSub: { fontSize: FontSize.sm, color: Colors.text.secondary, textAlign: 'center' },
  list: { gap: Spacing.sm },
  item: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base,
    gap: Spacing.sm,
  },
  itemExpanded: { borderLeftWidth: 3, borderLeftColor: Colors.primary },
  question: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  questionText: { flex: 1, fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  answer: { fontSize: FontSize.base, color: Colors.text.secondary, lineHeight: 24 },
  footer: {
    alignItems: 'center', gap: 8, padding: Spacing.xl,
    marginTop: Spacing.lg,
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
  },
  footerText: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text.primary },
  footerSub: { fontSize: FontSize.sm, color: Colors.text.secondary },
});
