import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Animated,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import Toast from 'react-native-toast-message';
import { useAuth } from '../../src/context/AuthContext';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sub?: string;
  route: string;
  color?: string;
  requiresAuth?: boolean;
  badge?: string;
}

const MENU_SECTIONS: { title: string; items: MenuItem[] }[] = [
  {
    title: 'My Listings',
    items: [
      { icon: 'add-circle-outline', label: 'Post a Listing', sub: 'Choose one of four categories', route: '/create-listing', requiresAuth: true },
      { icon: 'home-outline', label: 'My Listings', sub: 'Manage your posts', route: '/profile/hosted-by-me', requiresAuth: true },
      { icon: 'heart-outline', label: 'Saved Listings', sub: 'Your liked posts', route: '/profile/liked-posts', requiresAuth: true },
    ],
  },
  {
    title: 'Advertising',
    items: [
      { icon: 'megaphone-outline', label: 'Manage Ads', sub: 'Your active ads', route: '/profile/manage-ads', requiresAuth: true },
      { icon: 'add-circle-outline', label: 'Create Ad', sub: 'Launch a sponsored campaign', route: '/profile/create-sponsored-ad', requiresAuth: true },
      { icon: 'pricetag-outline', label: 'Packages & Pricing', sub: 'Listings, advertisements and bank details', route: '/ad-pricing' },
    ],
  },
  {
    title: 'Finance',
    items: [
      { icon: 'receipt-outline', label: 'Payment History', sub: 'Your transactions', route: '/profile/payments', requiresAuth: true },
    ],
  },
  {
    title: 'Community',
    items: [
      { icon: 'newspaper-outline', label: 'Community Stories', sub: 'Browse without signing in', route: '/stories' },
      { icon: 'create-outline', label: 'Post a Blog', sub: 'Share images, videos and experiences', route: '/stories/create', requiresAuth: true },
      { icon: 'help-circle-outline', label: 'FAQs', route: '/faqs' },
      { icon: 'headset-outline', label: 'Support', route: '/support' },
      { icon: 'shield-checkmark-outline', label: 'Privacy & Legal', route: '/legal/privacy' },
    ],
  },
];

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const entranceValues = useRef(
    Array.from({ length: MENU_SECTIONS.length + 2 }, () => new Animated.Value(0)),
  ).current;

  useEffect(() => {
    const entranceAnimation = Animated.stagger(
      60,
      entranceValues.map((value) => Animated.spring(value, {
        toValue: 1,
        tension: 90,
        friction: 12,
        useNativeDriver: true,
      })),
    );

    entranceAnimation.start();
    return () => entranceAnimation.stop();
  }, [entranceValues]);

  const entranceStyle = (index: number) => ({
    opacity: entranceValues[index],
    transform: [{
      translateY: entranceValues[index].interpolate({
        inputRange: [0, 1],
        outputRange: [16, 0],
      }),
    }],
  });

  const goTo = (route: string) => {
    void Haptics.selectionAsync();
    router.push(route as any);
  };

  const navigate = (item: MenuItem) => {
    if (item.requiresAuth && !user) {
      goTo('/(auth)/login');
      return;
    }
    goTo(item.route);
  };

  const handleLogout = () => {
    void Haptics.selectionAsync();
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          try {
            await logout();
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Toast.show({ type: 'success', text1: 'Signed out successfully' });
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
  };

  const avatarUrl = user?.avatar
    || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=10b981&color=fff&size=200`;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <Animated.View style={entranceStyle(0)}>
          <LinearGradient colors={[Colors.primaryDarker, Colors.primaryDark, Colors.primary]} style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.avatarSection}>
              <View style={styles.avatarWrap}>
                <Image
                  source={{ uri: avatarUrl }}
                  style={styles.avatar}
                  contentFit="cover"
                  recyclingKey={avatarUrl}
                  transition={160}
                />
                {user && (
                  <TouchableOpacity
                    style={styles.editAvatarBtn}
                    onPress={() => goTo('/profile/edit')}
                    activeOpacity={0.75}
                  >
                    <Ionicons name="camera" size={14} color="#fff" />
                  </TouchableOpacity>
                )}
              </View>
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user?.name || 'Guest User'}</Text>
                {user?.email && <Text style={styles.userEmail}>{user.email}</Text>}
                {user?.location && (
                  <View style={styles.locationRow}>
                    <Ionicons name="location-outline" size={13} color="rgba(255,255,255,0.8)" />
                    <Text style={styles.userLocation}>{user.location}</Text>
                  </View>
                )}
              </View>
            </View>

            {user ? (
              <TouchableOpacity style={styles.editBtn} onPress={() => goTo('/profile/edit')} activeOpacity={0.8}>
                <Ionicons name="create-outline" size={18} color={Colors.primary} />
                <Text style={styles.editBtnText}>Edit Profile</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.editBtn} onPress={() => goTo('/(auth)/login')} activeOpacity={0.8}>
                <Ionicons name="log-in-outline" size={18} color={Colors.primary} />
                <Text style={styles.editBtnText}>Sign In</Text>
              </TouchableOpacity>
            )}
          </View>

          {user && !user.isVerified && (
            <TouchableOpacity
              style={styles.verifyBanner}
              onPress={() => goTo('/(auth)/verify-email')}
              activeOpacity={0.8}
            >
              <Ionicons name="warning-outline" size={16} color="#92400e" />
              <Text style={styles.verifyText}>Verify your email to unlock all features</Text>
              <Ionicons name="chevron-forward" size={14} color="#92400e" />
            </TouchableOpacity>
          )}
          </LinearGradient>
        </Animated.View>

        {/* Menu Sections */}
        {MENU_SECTIONS.map((section, sectionIndex) => (
          <Animated.View key={section.title} style={[styles.section, entranceStyle(sectionIndex + 1)]}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={[styles.menuCard, Shadow.sm]}>
              {section.items.map((item, idx) => (
                <TouchableOpacity
                  key={item.route}
                  style={[styles.menuItem, idx < section.items.length - 1 && styles.menuItemBorder]}
                  onPress={() => navigate(item)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.menuIcon, { backgroundColor: item.color ? `${item.color}20` : Colors.primaryLighter }]}>
                    <Ionicons
                      name={item.icon}
                      size={20}
                      color={item.color || Colors.primary}
                    />
                  </View>
                  <View style={styles.menuTextWrap}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    {item.sub && <Text style={styles.menuSub}>{item.sub}</Text>}
                  </View>
                  {item.badge && (
                    <View style={styles.itemBadge}>
                      <Text style={styles.itemBadgeText}>{item.badge}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        ))}

        {/* Sign Out / Sign In */}
        {user ? (
          <Animated.View style={[styles.section, entranceStyle(MENU_SECTIONS.length + 1)]}>
            <TouchableOpacity
              style={[styles.logoutBtn, Shadow.sm]}
              onPress={handleLogout}
              disabled={loggingOut}
              activeOpacity={0.8}
            >
              <Ionicons name="log-out-outline" size={20} color={Colors.destructive} />
              <Text style={styles.logoutText}>{loggingOut ? 'Signing out...' : 'Sign Out'}</Text>
            </TouchableOpacity>
          </Animated.View>
        ) : (
          <Animated.View style={[styles.section, entranceStyle(MENU_SECTIONS.length + 1)]}>
            <TouchableOpacity
              style={[styles.loginBtn, Shadow.sm]}
              onPress={() => goTo('/(auth)/login')}
              activeOpacity={0.8}
            >
              <Ionicons name="log-in-outline" size={20} color="#fff" />
              <Text style={styles.loginBtnText}>Sign In to your account</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.registerBtn}
              onPress={() => goTo('/(auth)/register')}
              activeOpacity={0.7}
            >
              <Text style={styles.registerBtnText}>Create a new account</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        <Text style={styles.version}>SLbooking v1.0.0 • Explore Sri Lanka</Text>
        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.base, paddingTop: Spacing.md, paddingBottom: Spacing.xl },
  headerContent: { gap: Spacing.md },
  avatarSection: { flexDirection: 'row', gap: Spacing.md, alignItems: 'center' },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.7)',
  },
  editAvatarBtn: {
    position: 'absolute', bottom: 0, right: 0,
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: Colors.primaryDark,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
  },
  userInfo: { flex: 1, gap: 3 },
  userName: { fontSize: FontSize.xl, fontWeight: FontWeight.bold, color: '#fff' },
  userEmail: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.8)' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2 },
  userLocation: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.8)' },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: Radius.full, paddingHorizontal: 16, paddingVertical: 8,
  },
  editBtnText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: FontWeight.semibold },
  verifyBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: Spacing.md,
    backgroundColor: '#fef3c7',
    borderRadius: Radius.md, padding: 12,
  },
  verifyText: { flex: 1, fontSize: FontSize.xs, color: '#92400e', fontWeight: FontWeight.medium },

  section: { paddingHorizontal: Spacing.base, paddingTop: Spacing.lg },
  sectionTitle: {
    fontSize: FontSize.xs, fontWeight: FontWeight.bold,
    color: Colors.text.tertiary, textTransform: 'uppercase',
    letterSpacing: 0.8, marginBottom: Spacing.sm,
  },
  menuCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, overflow: 'hidden' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    padding: Spacing.md, gap: Spacing.md,
  },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuTextWrap: { flex: 1 },
  menuLabel: { fontSize: FontSize.base, fontWeight: FontWeight.medium, color: Colors.text.primary },
  menuSub: { fontSize: FontSize.xs, color: Colors.text.tertiary, marginTop: 1 },
  itemBadge: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.full, paddingHorizontal: 8, paddingVertical: 2,
  },
  itemBadgeText: { fontSize: 10, color: '#fff', fontWeight: FontWeight.bold },

  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.destructiveLight,
    borderRadius: Radius.lg, padding: 16,
  },
  logoutText: { fontSize: FontSize.base, color: Colors.destructive, fontWeight: FontWeight.semibold },

  loginBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg, padding: 16,
  },
  loginBtnText: { fontSize: FontSize.base, color: '#fff', fontWeight: FontWeight.bold },
  registerBtn: { alignItems: 'center', marginTop: 12 },
  registerBtnText: { fontSize: FontSize.base, color: Colors.primary, fontWeight: FontWeight.semibold },

  version: {
    textAlign: 'center', fontSize: FontSize.xs,
    color: Colors.text.tertiary, marginTop: Spacing.xl,
  },
});
