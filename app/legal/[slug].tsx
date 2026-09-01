import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, FontSize, FontWeight, Radius, Shadow, Spacing } from '../../src/lib/theme';
import { SUPPORT } from '../../src/lib/config';

const POLICIES = {
  privacy: {
    title: 'Privacy Policy', icon: 'shield-checkmark-outline' as const,
    intro: 'How the SLbooking mobile app handles public listing data and your account information.',
    sections: [
      ['Information used', 'The app uses account details you provide, listing and story content, messages, reviews, favourites, ad details and bank-transfer receipt URLs to provide the public-user service.'],
      ['Authentication', 'Signed-in requests use secure HTTP-only SLbooking cookies held by the device cookie store. The app does not embed server, storage, SMTP, OAuth or administrator secrets.'],
      ['Public content', 'Listing titles, descriptions, media, location, ratings, reviews, stories and public host details may be visible to other users. Never publish sensitive information in public fields.'],
      ['Your choices', `You can edit your profile and owned content or contact ${SUPPORT.email} for privacy questions.`],
    ],
  },
  terms: {
    title: 'Terms of Use', icon: 'document-text-outline' as const,
    intro: 'The mobile app is a public listing and communication service for SLbooking users.',
    sections: [
      ['Acceptable use', 'Provide accurate information, use only media you are allowed to publish, communicate respectfully and do not impersonate another person or business.'],
      ['Marketplace scope', 'The app supports Repair Services, Lifestyle, Businesses and Lands. It does not provide reservations, bookings, guest checkout or card payments. Agreements made directly with owners are between the involved users.'],
      ['Content controls', 'You may edit or permanently delete your own listings and stories. SLbooking may suspend content that violates policies or applicable law.'],
      ['Administrator access', 'Administrator tools are website-only. Administrator accounts are rejected by the mobile app.'],
    ],
  },
  payment: {
    title: 'Payment Policy', icon: 'receipt-outline' as const,
    intro: 'Listing packages and sponsored campaigns currently use bank transfer only.',
    sections: [
      ['Package pricing', 'Listing packages are loaded from the SLbooking API so current category, duration and price information is shown before payment. Sponsored campaign prices depend on media type and duration.'],
      ['Receipt verification', 'Transfer the exact displayed amount, upload a clear supported receipt, and retain the original. Status remains pending until verification in the website admin portal.'],
      ['Activation', 'Listing expiry and sponsored-ad activation are applied only after approval. The mobile app cannot approve or feature its own content.'],
      ['Payment status', 'Payment History shows pending, pending verification, completed, failed and refunded statuses returned by SLbooking.'],
    ],
  },
  refund: {
    title: 'Refund Policy', icon: 'return-down-back-outline' as const,
    intro: 'There is currently no in-app refund-request workflow or refund-request API.',
    sections: [
      ['Questions about a transfer', `Email ${SUPPORT.email} or message ${SUPPORT.whatsappDisplay} on WhatsApp with your payment reference. Do not submit the same receipt repeatedly.`],
      ['Status', 'If SLbooking records a refund, Payment History can display the refunded status. Displaying a status does not create a separate in-app request process.'],
    ],
  },
  cancellation: {
    title: 'Cancellation Policy', icon: 'close-circle-outline' as const,
    intro: 'SLbooking does not currently operate a booking or reservation system in the mobile app.',
    sections: [
      ['No reservation cancellation', 'Because there is no booking API, there is no booking-cancellation screen. Contact a listing owner directly about any arrangement made outside SLbooking.'],
      ['Owned content', 'You can permanently delete your own listing from My Listings. Deletion is different from cancelling a payment and cannot be undone in the app.'],
    ],
  },
  'ticket-policy': {
    title: 'Support Policy', icon: 'headset-outline' as const,
    intro: 'Support information is provided without an in-app ticket-management system.',
    sections: [
      ['How to contact us', `Message ${SUPPORT.whatsappDisplay} on WhatsApp during ${SUPPORT.hours}, or compose an email to ${SUPPORT.email}.`],
      ['No ticket endpoint', 'The app opens WhatsApp or your email client and does not submit, track, escalate or close support tickets through an API.'],
      ['Address', SUPPORT.address.replace('\n', ', ')],
    ],
  },
} as const;

type PolicySlug = keyof typeof POLICIES;
const ORDER: PolicySlug[] = ['privacy', 'terms', 'payment', 'refund', 'cancellation', 'ticket-policy'];

export default function LegalPolicyScreen() {
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const active: PolicySlug = slug && slug in POLICIES ? slug as PolicySlug : 'privacy';
  const policy = POLICIES[active];
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
          {ORDER.map((item) => <TouchableOpacity key={item} style={[styles.tab, active === item && styles.tabActive]} onPress={() => router.replace(`/legal/${item}` as any)}><Text style={[styles.tabText, active === item && styles.tabTextActive]}>{POLICIES[item].title.replace(' Policy', '')}</Text></TouchableOpacity>)}
        </ScrollView>
        <View style={styles.hero}><View style={styles.icon}><Ionicons name={policy.icon} size={29} color={Colors.primary} /></View><Text style={styles.title}>{policy.title}</Text><Text style={styles.intro}>{policy.intro}</Text></View>
        {policy.sections.map(([heading, body]) => <View key={heading} style={[styles.card, Shadow.sm]}><Text style={styles.heading}>{heading}</Text><Text style={styles.body}>{body}</Text></View>)}
        <Text style={styles.note}>This content describes the current mobile service and does not add an API or workflow that the SLbooking backend does not provide.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background }, content: { paddingBottom: 50 }, tabs: { paddingHorizontal: Spacing.base, paddingVertical: 12, gap: 8 },
  tab: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: Radius.full, paddingHorizontal: 13, paddingVertical: 7 }, tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { color: Colors.text.secondary, fontSize: FontSize.xs, fontWeight: FontWeight.semibold }, tabTextActive: { color: '#fff' },
  hero: { alignItems: 'center', paddingHorizontal: Spacing.xl, paddingVertical: Spacing.lg, gap: 8 }, icon: { width: 62, height: 62, borderRadius: 20, backgroundColor: Colors.primaryLighter, alignItems: 'center', justifyContent: 'center' },
  title: { color: Colors.text.primary, fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold, textAlign: 'center' }, intro: { color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 21, textAlign: 'center' },
  card: { marginHorizontal: Spacing.base, marginBottom: 10, backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, gap: 7 }, heading: { color: Colors.text.primary, fontSize: FontSize.base, fontWeight: FontWeight.bold }, body: { color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 22 },
  note: { color: Colors.text.tertiary, fontSize: FontSize.xs, lineHeight: 18, textAlign: 'center', padding: Spacing.xl },
});
