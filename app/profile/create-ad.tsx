import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/api';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import type { AdPackage } from '../../src/lib/types';

export default function CreateAdScreen() {
  const [packages, setPackages] = useState<AdPackage[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<AdPackage | null>(null);
  const [adName, setAdName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [slipUri, setSlipUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.packages.getAll().then(setPackages).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const pickSlip = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ quality: 0.9 });
    if (!res.canceled && res.assets[0]) setSlipUri(res.assets[0].uri);
  };

  const handleSubmit = async () => {
    if (!selectedPkg) { Toast.show({ type: 'error', text1: 'Select a package' }); return; }
    if (!adName.trim()) { Toast.show({ type: 'error', text1: 'Ad name is required' }); return; }
    setSubmitting(true);
    try {
      let slipUrl: string | undefined;
      if (slipUri) {
        const filename = slipUri.split('/').pop() || 'slip.jpg';
        const { upload_url, public_url } = await api.upload.presign(filename, 'image/jpeg', 'payment_slip');
        const blob = await fetch(slipUri).then((r) => r.blob());
        await api.upload.uploadToS3(upload_url, blob, 'image/jpeg');
        slipUrl = public_url;
      }
      await api.payments.create({
        package_id: selectedPkg.id,
        amount_lkr: selectedPkg.price_lkr,
        payment_method: paymentMethod,
        ad_name: adName.trim(),
        ad_duration: selectedPkg.duration_days,
        slip_url: slipUrl,
      });
      Toast.show({ type: 'success', text1: 'Ad created!', text2: 'Pending admin verification.' });
      router.back();
    } catch {
      Toast.show({ type: 'error', text1: 'Could not create ad' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Packages */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Package</Text>
            {packages.map((pkg) => (
              <TouchableOpacity
                key={pkg.id}
                style={[styles.pkgCard, selectedPkg?.id === pkg.id && styles.pkgCardSelected, Shadow.sm]}
                onPress={() => setSelectedPkg(pkg)}
              >
                {pkg.is_featured && (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularText}>Popular</Text>
                  </View>
                )}
                <View style={styles.pkgTop}>
                  <LinearGradient colors={[Colors.primary, Colors.primaryDark]} style={styles.pkgIcon}>
                    <Ionicons name="megaphone" size={20} color="#fff" />
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pkgName}>{pkg.name}</Text>
                    <Text style={styles.pkgCategory}>{pkg.category}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.pkgPrice}>LKR {Number(pkg.price_lkr).toLocaleString()}</Text>
                    <Text style={styles.pkgDuration}>{pkg.duration_days} days</Text>
                  </View>
                </View>
                {selectedPkg?.id === pkg.id && (
                  <View style={styles.selectedCheck}>
                    <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Ad Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ad Details</Text>
            <Input
              label="Ad Name / Business Name"
              value={adName}
              onChangeText={setAdName}
              placeholder="Your business or listing name"
              leftIcon={<Ionicons name="megaphone-outline" size={20} color={Colors.text.tertiary} />}
            />
          </View>

          {/* Payment */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment</Text>
            <View style={styles.methodsRow}>
              {['Bank Transfer', 'Online Banking', 'Cash Deposit'].map((method) => (
                <TouchableOpacity
                  key={method}
                  style={[styles.methodChip, paymentMethod === method && styles.methodChipActive]}
                  onPress={() => setPaymentMethod(method)}
                >
                  <Text style={[styles.methodText, paymentMethod === method && styles.methodTextActive]}>
                    {method}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.slipBtn} onPress={pickSlip}>
              <Ionicons name={slipUri ? 'checkmark-circle' : 'cloud-upload-outline'} size={22} color={slipUri ? Colors.primary : Colors.text.tertiary} />
              <Text style={[styles.slipText, slipUri && styles.slipTextDone]}>
                {slipUri ? 'Payment slip attached' : 'Upload payment slip (optional)'}
              </Text>
            </TouchableOpacity>

            {selectedPkg && (
              <View style={styles.summary}>
                <Text style={styles.summaryLabel}>Total Amount</Text>
                <Text style={styles.summaryAmount}>LKR {Number(selectedPkg.price_lkr).toLocaleString()}</Text>
              </View>
            )}
          </View>

          <View style={{ padding: Spacing.base }}>
            <Button
              title="Submit Ad Request"
              onPress={handleSubmit}
              loading={submitting}
              fullWidth
              size="lg"
              icon={<Ionicons name="checkmark-circle-outline" size={20} color="#fff" />}
            />
            <Text style={styles.note}>
              Your ad will go live after admin verifies your payment.
            </Text>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: {},
  section: { padding: Spacing.base, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  sectionTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary },
  pkgCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: 16,
    borderWidth: 1.5, borderColor: Colors.border, position: 'relative',
  },
  pkgCardSelected: { borderColor: Colors.primary, backgroundColor: Colors.primaryLighter },
  popularBadge: {
    position: 'absolute', top: -8, right: 12,
    backgroundColor: '#f59e0b', borderRadius: Radius.full,
    paddingHorizontal: 10, paddingVertical: 2,
  },
  popularText: { fontSize: 10, color: '#fff', fontWeight: FontWeight.bold },
  pkgTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pkgIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  pkgName: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary },
  pkgCategory: { fontSize: FontSize.xs, color: Colors.text.secondary, marginTop: 2 },
  pkgPrice: { fontSize: FontSize.md, fontWeight: FontWeight.extrabold, color: Colors.primary },
  pkgDuration: { fontSize: FontSize.xs, color: Colors.text.tertiary },
  selectedCheck: { position: 'absolute', top: 12, right: 12 },

  methodsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  methodChip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: Radius.full, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  methodChipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  methodText: { fontSize: FontSize.sm, color: Colors.text.secondary },
  methodTextActive: { color: '#fff', fontWeight: FontWeight.semibold },

  slipBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: Colors.border, borderStyle: 'dashed',
    borderRadius: Radius.md, padding: 16,
  },
  slipText: { fontSize: FontSize.sm, color: Colors.text.tertiary },
  slipTextDone: { color: Colors.primary, fontWeight: FontWeight.semibold },

  summary: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.primaryLighter, borderRadius: Radius.md, padding: 14,
  },
  summaryLabel: { fontSize: FontSize.base, fontWeight: FontWeight.semibold, color: Colors.text.primary },
  summaryAmount: { fontSize: FontSize.lg, fontWeight: FontWeight.extrabold, color: Colors.primary },

  note: { fontSize: FontSize.xs, color: Colors.text.tertiary, textAlign: 'center', marginTop: Spacing.sm },
});
