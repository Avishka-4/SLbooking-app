import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';

export default function ForgotPasswordScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.primary} />
          </TouchableOpacity>
        </View>

        <View style={[styles.card, Shadow.md]}>
          <View style={styles.iconWrap}>
            <Ionicons name="key-outline" size={40} color={Colors.primary} />
          </View>

          <Text style={styles.title}>Password reset</Text>
          <Text style={styles.desc}>
            Mobile password reset is not available yet because reset links currently return to the website. It will be enabled after secure SLbooking app links are released.
          </Text>
          <View style={styles.notice}>
            <Ionicons name="shield-checkmark-outline" size={20} color={Colors.primary} />
            <Text style={styles.noticeText}>This prevents a reset session from being opened in the wrong app or browser.</Text>
          </View>
          <Button title="Back to Login" onPress={() => router.replace('/(auth)/login')} fullWidth style={{ marginTop: 24 }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { flexGrow: 1, padding: Spacing.base },
  header: { marginBottom: Spacing.md },
  backBtn: { padding: 4 },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  iconWrap: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.primaryLighter,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.bold, color: Colors.text.primary, textAlign: 'center' },
  desc: { fontSize: FontSize.base, color: Colors.text.secondary, textAlign: 'center', marginTop: 8, lineHeight: 22 },
  notice: { flexDirection: 'row', gap: 10, backgroundColor: Colors.primaryLighter, borderRadius: Radius.md, padding: 14, marginTop: Spacing.xl },
  noticeText: { flex: 1, color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 20 },
  backLink: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: Spacing.lg },
  backLinkText: { color: Colors.primary, fontWeight: FontWeight.semibold, fontSize: FontSize.base },
});
