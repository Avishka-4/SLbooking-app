import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { BANK_DETAILS, isSupportedCategory } from '../../src/lib/config';
import { Storage } from '../../src/lib/storage';
import { useAuth } from '../../src/context/AuthContext';
import { Button } from '../../src/components/ui/Button';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Radius, Shadow, Spacing } from '../../src/lib/theme';
import type { CheckoutDraft, ListingPackage, LocalAsset } from '../../src/lib/types';

export default function ListingCheckoutScreen() {
  const params = useLocalSearchParams<{ listingId?: string; category?: string; title?: string }>();
  const { user } = useAuth();
  const [draft, setDraft] = useState<CheckoutDraft | null>(null);
  const [packages, setPackages] = useState<ListingPackage[]>([]);
  const [selected, setSelected] = useState<ListingPackage | null>(null);
  const [receipt, setReceipt] = useState<LocalAsset | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    try {
      const saved = await Storage.getCheckoutDraft();
      const category = isSupportedCategory(params.category) ? params.category : saved?.category;
      const listingId = params.listingId || saved?.listingId;
      if (!category || !listingId) throw new Error('The checkout draft is missing. Open renewal from My Listings.');
      const current: CheckoutDraft = {
        kind: 'listing', listingId, category,
        listingTitle: params.title || saved?.listingTitle || 'Listing',
        createdAt: saved?.createdAt || new Date().toISOString(),
      };
      setDraft(current);
      await Storage.saveCheckoutDraft(current);
      const all = await api.packages.getAll();
      const matching = all
        .filter((item) => item.category.toLowerCase() === category)
        .sort((a, b) => a.duration_days - b.duration_days);
      setPackages(matching);
      setSelected(matching[0] || null);
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Could not prepare checkout', text2: error?.message });
    } finally {
      setLoading(false);
    }
  }, [params.category, params.listingId, params.title]);

  useEffect(() => { load(); }, [load]);

  const pickReceipt = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    const file = result.assets[0];
    if (file.size && file.size > 5 * 1024 * 1024) {
      Toast.show({ type: 'error', text1: 'Receipt is too large', text2: 'The maximum file size is 5 MB.' });
      return;
    }
    setReceipt({
      uri: file.uri,
      name: file.name,
      type: file.mimeType || 'application/octet-stream',
      size: file.size,
      file: file.file,
    });
  };

  const submit = async () => {
    if (!draft || !selected || !receipt) {
      Toast.show({ type: 'error', text1: 'Choose a package and add your bank receipt.' });
      return;
    }
    setSubmitting(true);
    try {
      const slipUrl = await api.upload.receipt(receipt);
      await api.payments.create({
        listing_id: draft.listingId,
        amount_lkr: selected.price_lkr,
        payment_method: 'bank_transfer',
        slip_url: slipUrl,
        ad_duration: selected.duration_days,
        package_id: selected.id,
      });
      await Storage.clearCheckoutDraft();
      Toast.show({ type: 'success', text1: 'Receipt submitted', text2: 'Approval and the new expiry date will appear in Payment History.' });
      router.replace('/profile/payments');
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Payment submission failed', text2: error?.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) return <SafeAreaView style={styles.center}><Button title="Sign in to continue" onPress={() => router.replace('/(auth)/login')} /></SafeAreaView>;
  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.intro}>
          <Text style={styles.eyebrow}>LISTING PACKAGE</Text>
          <Text style={styles.title}>{draft?.listingTitle || 'Complete your listing'}</Text>
          <Text style={styles.subtitle}>Choose the live package that matches your listing category.</Text>
        </View>

        <View style={styles.packageGrid}>
          {packages.map((item) => {
            const active = selected?.id === item.id;
            return (
              <TouchableOpacity key={item.id} style={[styles.packageCard, active && styles.packageCardActive]} onPress={() => setSelected(item)}>
                <View style={[styles.radio, active && styles.radioActive]}>{active && <View style={styles.radioDot} />}</View>
                <Text style={styles.packageDays}>{item.duration_days} days</Text>
                <Text style={styles.packagePrice}>Rs {item.price_lkr.toLocaleString()}</Text>
                <Text style={styles.packageName}>{item.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {!packages.length && <Text style={styles.empty}>No active packages are available for this category. Pull back and try again later.</Text>}

        <View style={[styles.bankCard, Shadow.sm]}>
          <View style={styles.row}><Ionicons name="business-outline" size={20} color={Colors.accent} /><Text style={styles.cardTitle}>Deposit to this account</Text></View>
          <Text style={styles.bankInstruction}>
            You must deposit {selected ? `Rs ${selected.price_lkr.toLocaleString()}` : 'the exact selected package amount'} to the account below before uploading your receipt.
          </Text>
          <Info label="Account Number" value={BANK_DETAILS.account} />
          <Info label="Bank name and code" value={BANK_DETAILS.bank} />
          <Info label="Branch name and code" value={BANK_DETAILS.branch} />
          <Text style={styles.bankNote}>Keep a clear receipt image or PDF as proof of payment.</Text>
        </View>

        <TouchableOpacity style={[styles.receiptCard, receipt && styles.receiptReady]} onPress={pickReceipt}>
          <Ionicons name={receipt ? 'checkmark-circle' : 'cloud-upload-outline'} size={30} color={receipt ? Colors.success : Colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.receiptTitle}>{receipt ? 'Receipt ready' : 'Upload bank receipt'}</Text>
            <Text style={styles.receiptText} numberOfLines={1}>{receipt?.name || 'JPG, PNG, WebP or PDF - maximum 5 MB'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.text.tertiary} />
        </TouchableOpacity>

        <Button title="Submit for Verification" onPress={submit} loading={submitting} disabled={!selected || !receipt} fullWidth size="lg" />
        <Text style={styles.disclaimer}>Payments are bank transfer only. Approval happens in the website admin portal; the app cannot approve its own listing.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <View style={styles.infoRow}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background }, center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  content: { padding: Spacing.base, gap: Spacing.lg, paddingBottom: 60 },
  intro: { gap: 5 }, eyebrow: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.bold, letterSpacing: 1.2 },
  title: { fontSize: FontSize['2xl'], color: Colors.text.primary, fontWeight: FontWeight.extrabold },
  subtitle: { fontSize: FontSize.sm, color: Colors.text.secondary, lineHeight: 20 },
  packageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  packageCard: { width: '48%', backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1.5, borderColor: Colors.border, padding: 14, gap: 4 },
  packageCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLighter },
  radio: { position: 'absolute', right: 12, top: 12, width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, borderColor: Colors.border },
  radioActive: { borderColor: Colors.primary }, radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary, margin: 3.5 },
  packageDays: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary },
  packagePrice: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.primary }, packageName: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  empty: { color: Colors.text.secondary, textAlign: 'center' },
  bankCard: { backgroundColor: Colors.primaryDarker, borderRadius: Radius.xl, padding: 18, gap: 12 }, row: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  cardTitle: { fontSize: FontSize.base, color: '#fff', fontWeight: FontWeight.bold }, infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  bankInstruction: { fontSize: FontSize.sm, color: '#fff', lineHeight: 20, fontWeight: FontWeight.semibold },
  infoLabel: { fontSize: FontSize.sm, color: 'rgba(255,255,255,0.65)' }, infoValue: { flex: 1, textAlign: 'right', fontSize: FontSize.sm, color: '#fff', fontWeight: FontWeight.semibold },
  bankNote: { fontSize: FontSize.xs, color: 'rgba(255,255,255,0.7)', lineHeight: 18 },
  receiptCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1.5, borderStyle: 'dashed', borderColor: Colors.borderFocus, padding: 16 },
  receiptReady: { borderStyle: 'solid', backgroundColor: Colors.successLight }, receiptTitle: { fontSize: FontSize.base, color: Colors.text.primary, fontWeight: FontWeight.bold },
  receiptText: { fontSize: FontSize.xs, color: Colors.text.tertiary, marginTop: 2 }, disclaimer: { fontSize: FontSize.xs, color: Colors.text.tertiary, textAlign: 'center', lineHeight: 18 },
});
