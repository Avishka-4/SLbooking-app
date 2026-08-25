import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../src/lib/theme';
import { SL_DISTRICTS, PRICE_UNITS } from '../../src/lib/constants';
import type { Listing } from '../../src/lib/types';

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [priceUnit, setPriceUnit] = useState('');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState('');

  useEffect(() => {
    if (!id) return;
    api.listings.getById(id)
      .then((data) => {
        setListing(data);
        setTitle(data.title);
        setDescription(data.description || '');
        setPrice(data.price == null ? '' : String(data.price));
        setPriceUnit(data.price_unit || PRICE_UNITS[0]);
        setDistrict(data.district);
        setAddress(data.address || '');
      })
      .catch(() => Toast.show({ type: 'error', text1: 'Could not load listing' }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!title.trim() || !price || !district) {
      Toast.show({ type: 'error', text1: 'Please fill required fields' });
      return;
    }
    setSaving(true);
    try {
      await api.listings.update(id!, {
        title: title.trim(),
        description: description.trim(),
        price: parseFloat(price),
        price_unit: priceUnit,
        district,
        address: address.trim(),
      });
      Toast.show({ type: 'success', text1: 'Listing updated!' });
      router.back();
    } catch {
      Toast.show({ type: 'error', text1: 'Could not update listing' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!listing) return null;

  const PickerRow = ({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) => (
    <View style={styles.pickerWrap}>
      <Text style={styles.pickerLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerRow}>
        {options.map((opt) => (
          <TouchableOpacity
            key={opt}
            style={[styles.chip, value === opt && styles.chipActive]}
            onPress={() => onChange(opt)}
          >
            <Text style={[styles.chipText, value === opt && styles.chipTextActive]}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <Input
              label="Title *"
              value={title}
              onChangeText={setTitle}
              maxLength={200}
              placeholder="Listing title"
            />
            <Input
              label="Description *"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              style={{ minHeight: 130, textAlignVertical: 'top' }}
              placeholder="Describe your listing..."
            />
            <Input
              label="Price (LKR) *"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              placeholder="0"
            />
            <PickerRow label="Price Unit" options={PRICE_UNITS} value={priceUnit} onChange={setPriceUnit} />
            <PickerRow label="District *" options={SL_DISTRICTS} value={district} onChange={setDistrict} />
            <Input
              label="Address"
              value={address}
              onChangeText={setAddress}
              placeholder="Street address or landmark"
            />
            <Button title="Save Changes" onPress={handleSave} loading={saving} fullWidth size="lg" />
          </View>
          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.base },
  form: { gap: Spacing.md },
  pickerWrap: { gap: 6 },
  pickerLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.text.primary },
  pickerRow: { gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: Radius.full, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: FontSize.sm, color: Colors.text.secondary },
  chipTextActive: { color: '#fff', fontWeight: FontWeight.medium },
});
