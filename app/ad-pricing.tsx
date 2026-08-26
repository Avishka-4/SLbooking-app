import React, { useEffect, useRef } from 'react';
import {
  Animated,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { BANK_DETAILS } from '../src/lib/config';
import { AD_PRICES } from '../src/lib/constants';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../src/lib/theme';

type PricePlan = {
  duration: string;
  price: number;
  popular?: boolean;
};

type ListingPriceGroup = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  plans: PricePlan[];
};

const LISTING_PACKAGES: ListingPriceGroup[] = [
  {
    title: 'Rentals & Lifestyle Services',
    subtitle: 'The same rates apply to both service categories.',
    icon: 'sparkles-outline',
    plans: [
      { duration: '1 month', price: 400 },
      { duration: '2 months', price: 600 },
      { duration: '6 months', price: 1000, popular: true },
      { duration: '12 months', price: 1500 },
    ],
  },
  {
    title: 'Businesses',
    subtitle: 'Longer visibility for business opportunities.',
    icon: 'briefcase-outline',
    plans: [
      { duration: '6 months', price: 1500 },
      { duration: '12 months', price: 3000, popular: true },
    ],
  },
  {
    title: 'Lands',
    subtitle: 'Choose the visibility period that fits your sale.',
    icon: 'map-outline',
    plans: [
      { duration: '1 month', price: 1000 },
      { duration: '2 months', price: 1500 },
      { duration: '3 months', price: 2000, popular: true },
      { duration: '6 months', price: 3000 },
    ],
  },
];

const AD_PACKAGES: ListingPriceGroup[] = [
  {
    title: 'Image Advertisements',
    subtitle: 'A polished poster placed inside discovery results.',
    icon: 'image-outline',
    plans: [
      { duration: '7 days', price: AD_PRICES.image[7] },
      { duration: '14 days', price: AD_PRICES.image[14], popular: true },
    ],
  },
  {
    title: 'Video Advertisements',
    subtitle: 'Video creative for a more engaging campaign.',
    icon: 'videocam-outline',
    plans: [
      { duration: '7 days', price: AD_PRICES.video[7] },
      { duration: '14 days', price: AD_PRICES.video[14], popular: true },
    ],
  },
];

function Entrance({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(progress, {
      toValue: 1,
      delay,
      tension: 75,
      friction: 11,
      useNativeDriver: true,
    }).start();
  }, [delay, progress]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [{
          translateY: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [18, 0],
          }),
        }],
      }}
    >
      {children}
    </Animated.View>
  );
}

function PressAction({
  title,
  icon,
  onPress,
  outline = false,
  style,
}: {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  outline?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const animate = (value: number) => Animated.spring(scale, {
    toValue: value,
    tension: 250,
    friction: 17,
    useNativeDriver: true,
  }).start();

  return (
    <Animated.View style={[style, { transform: [{ scale }] }]}>
      <TouchableOpacity
        style={[styles.action, outline && styles.actionOutline]}
        onPressIn={() => animate(0.96)}
        onPressOut={() => animate(1)}
        onPress={() => {
          void Haptics.selectionAsync();
          onPress();
        }}
        activeOpacity={0.9}
      >
        <Ionicons name={icon} size={18} color={outline ? Colors.primary : Colors.text.inverse} />
        <Text style={[styles.actionText, outline && styles.actionTextOutline]}>{title}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function PackageGroup({ group }: { group: ListingPriceGroup }) {
  return (
    <View style={[styles.packageCard, Shadow.sm]}>
      <View style={styles.packageHeader}>
        <View style={styles.packageIcon}>
          <Ionicons name={group.icon} size={23} color={Colors.primary} />
        </View>
        <View style={styles.packageHeading}>
          <Text style={styles.packageTitle}>{group.title}</Text>
          <Text style={styles.packageSubtitle}>{group.subtitle}</Text>
        </View>
      </View>
      <View style={styles.planGrid}>
        {group.plans.map((plan) => (
          <View key={`${group.title}-${plan.duration}`} style={[styles.plan, plan.popular && styles.planPopular]}>
            {plan.popular && <Text style={styles.popularLabel}>POPULAR</Text>}
            <Text style={styles.planDuration}>{plan.duration}</Text>
            <Text style={styles.planPrice}>LKR {plan.price.toLocaleString()}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function BankDetail({ label, value, prominent = false }: { label: string; value: string; prominent?: boolean }) {
  return (
    <View style={styles.bankDetail}>
      <Text style={styles.bankLabel}>{label}</Text>
      <Text style={[styles.bankValue, prominent && styles.bankAccount]}>{value}</Text>
    </View>
  );
}

export default function PackagesPricingScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Entrance delay={30}>
          <LinearGradient colors={[Colors.primaryDarker, Colors.primary]} style={styles.hero}>
            <View style={styles.heroIcon}>
              <Ionicons name="pricetags-outline" size={28} color={Colors.primary} />
            </View>
            <Text style={styles.heroEyebrow}>CLEAR, SIMPLE PRICING</Text>
            <Text style={styles.heroTitle}>Packages & Pricing</Text>
            <Text style={styles.heroSubtitle}>
              Choose a listing period or sponsored advertisement package, then pay by bank transfer.
            </Text>
          </LinearGradient>
        </Entrance>

        <Entrance delay={100}>
          <View style={styles.sectionHeading}>
            <View>
              <Text style={styles.sectionEyebrow}>LISTINGS</Text>
              <Text style={styles.sectionTitle}>Listing packages</Text>
            </View>
            <View style={styles.sectionBadge}>
              <Ionicons name="calendar-outline" size={15} color={Colors.primary} />
              <Text style={styles.sectionBadgeText}>4 categories</Text>
            </View>
          </View>
        </Entrance>

        {LISTING_PACKAGES.map((group, index) => (
          <Entrance key={group.title} delay={150 + (index * 60)}>
            <PackageGroup group={group} />
          </Entrance>
        ))}

        <Entrance delay={350}>
          <PressAction
            title="Create a Listing"
            icon="add-circle-outline"
            onPress={() => router.push('/create-listing' as any)}
          />
        </Entrance>

        <Entrance delay={410}>
          <View style={[styles.sectionHeading, styles.adHeading]}>
            <View>
              <Text style={styles.sectionEyebrow}>ADVERTISEMENTS</Text>
              <Text style={styles.sectionTitle}>Sponsored ad packages</Text>
            </View>
            <View style={styles.sectionBadge}>
              <Ionicons name="megaphone-outline" size={15} color={Colors.primary} />
              <Text style={styles.sectionBadgeText}>Image or video</Text>
            </View>
          </View>
        </Entrance>

        {AD_PACKAGES.map((group, index) => (
          <Entrance key={group.title} delay={460 + (index * 60)}>
            <PackageGroup group={group} />
          </Entrance>
        ))}

        <Entrance delay={590}>
          <PressAction
            title="Create an Advertisement"
            icon="megaphone-outline"
            onPress={() => router.push('/profile/create-sponsored-ad' as any)}
            outline
          />
        </Entrance>

        <Entrance delay={650}>
          <LinearGradient colors={[Colors.primaryDarker, Colors.primaryDark]} style={[styles.bankCard, Shadow.md]}>
            <View style={styles.bankHeader}>
              <View style={styles.bankIcon}>
                <Ionicons name="business-outline" size={23} color={Colors.accent} />
              </View>
              <View style={styles.bankHeaderCopy}>
                <Text style={styles.bankTitle}>Deposit the package amount here</Text>
                <Text style={styles.bankInstruction}>
                  The full selected amount must be deposited to this account before you upload the payment receipt.
                </Text>
              </View>
            </View>
            <View style={styles.bankDetails}>
              <BankDetail label="Account Number" value={BANK_DETAILS.account} prominent />
              <BankDetail label="Bank name and code" value={BANK_DETAILS.bank} />
              <BankDetail label="Branch name and code" value={BANK_DETAILS.branch} />
            </View>
            <View style={styles.bankNotice}>
              <Ionicons name="information-circle-outline" size={18} color={Colors.primaryDarker} />
              <Text style={styles.bankNoticeText}>Bank transfer only. Keep a clear receipt for verification.</Text>
            </View>
          </LinearGradient>
        </Entrance>

        <Text style={styles.footerNote}>
          Listing checkout confirms active packages from SLbooking. Payments and advertisements become active only after website-admin approval.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.base, paddingBottom: 72, gap: Spacing.md },
  hero: { borderRadius: Radius['2xl'], padding: Spacing.xl, gap: Spacing.sm, ...Shadow.primary },
  heroIcon: { width: 54, height: 54, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.text.inverse },
  heroEyebrow: { marginTop: 4, fontSize: 10, letterSpacing: 1.2, color: Colors.primaryLight, fontWeight: FontWeight.bold },
  heroTitle: { fontSize: FontSize['3xl'], color: Colors.text.inverse, fontWeight: FontWeight.extrabold },
  heroSubtitle: { fontSize: FontSize.sm, lineHeight: 21, color: 'rgba(255,255,255,0.84)' },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.md },
  adHeading: { marginTop: Spacing.xl },
  sectionEyebrow: { fontSize: 10, color: Colors.primary, fontWeight: FontWeight.bold, letterSpacing: 1 },
  sectionTitle: { marginTop: 2, fontSize: FontSize.xl, color: Colors.text.primary, fontWeight: FontWeight.extrabold },
  sectionBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.full, backgroundColor: Colors.primaryLighter },
  sectionBadgeText: { fontSize: FontSize.xs, color: Colors.primaryDark, fontWeight: FontWeight.semibold },
  packageCard: { padding: Spacing.base, borderRadius: Radius.xl, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.borderLight, gap: Spacing.md },
  packageHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  packageIcon: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primaryLighter },
  packageHeading: { flex: 1, gap: 2 },
  packageTitle: { fontSize: FontSize.md, color: Colors.text.primary, fontWeight: FontWeight.bold },
  packageSubtitle: { fontSize: FontSize.xs, color: Colors.text.secondary, lineHeight: 17 },
  planGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  plan: { width: '48%', minHeight: 74, justifyContent: 'center', padding: 11, borderRadius: Radius.lg, backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border },
  planPopular: { backgroundColor: Colors.primaryLighter, borderColor: Colors.primaryLight },
  popularLabel: { fontSize: 8, color: Colors.primary, letterSpacing: 0.7, fontWeight: FontWeight.extrabold, marginBottom: 3 },
  planDuration: { fontSize: FontSize.sm, color: Colors.text.secondary, fontWeight: FontWeight.medium },
  planPrice: { marginTop: 3, fontSize: FontSize.lg, color: Colors.primaryDarker, fontWeight: FontWeight.extrabold },
  action: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: Radius.lg, backgroundColor: Colors.primary, ...Shadow.sm },
  actionOutline: { backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.primary },
  actionText: { fontSize: FontSize.base, color: Colors.text.inverse, fontWeight: FontWeight.bold },
  actionTextOutline: { color: Colors.primary },
  bankCard: { marginTop: Spacing.xl, borderRadius: Radius['2xl'], padding: Spacing.lg, gap: Spacing.md },
  bankHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md },
  bankIcon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)' },
  bankHeaderCopy: { flex: 1, gap: 5 },
  bankTitle: { fontSize: FontSize.lg, color: Colors.text.inverse, fontWeight: FontWeight.extrabold },
  bankInstruction: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.82)', lineHeight: 20 },
  bankDetails: { gap: Spacing.sm },
  bankDetail: { padding: Spacing.md, borderRadius: Radius.lg, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', gap: 4 },
  bankLabel: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.62)' },
  bankValue: { fontSize: FontSize.base, color: Colors.text.inverse, fontWeight: FontWeight.bold },
  bankAccount: { fontSize: FontSize.xl, letterSpacing: 1.4, color: '#F7DFA5' },
  bankNotice: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 11, borderRadius: Radius.lg, backgroundColor: '#F7DFA5' },
  bankNoticeText: { flex: 1, fontSize: FontSize.xs, lineHeight: 17, color: Colors.primaryDarker, fontWeight: FontWeight.semibold },
  footerNote: { paddingHorizontal: Spacing.sm, textAlign: 'center', fontSize: FontSize.xs, lineHeight: 18, color: Colors.text.tertiary },
});
