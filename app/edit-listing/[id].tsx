import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { Input } from '../../src/components/ui/Input';
import { ListingLocationFields } from '../../src/components/ListingLocationFields';
import { googleMapsUrlError } from '../../src/lib/listingLocation';
import { Button } from '../../src/components/ui/Button';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Spacing, Radius } from '../../src/lib/theme';
import { SL_DISTRICTS, PRICE_UNITS, REPAIR_PRICE_UNITS, REPAIR_SERVICE_TYPES } from '../../src/lib/constants';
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
  const [mapsUrl, setMapsUrl] = useState('');
  const [locationAttempted, setLocationAttempted] = useState(false);
  const [serviceType, setServiceType] = useState('');
  const [tagline, setTagline] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');

  useEffect(() => {
    if (!id) return;
    api.listings.getById(id)
      .then((data) => {
        setListing(data);
        setTitle(data.title);
        setDescription(data.description || '');
        setPrice(data.price == null ? '' : String(data.price));
        setPriceUnit(data.price_unit || (data.category === 'repair' ? REPAIR_PRICE_UNITS[0] : PRICE_UNITS[0]));
        setDistrict(data.district);
        setAddress(data.address || '');
        setMapsUrl(data.google_maps_url || '');
        setServiceType(data.repair?.service_type || '');
        setTagline(data.repair?.tagline || '');
        setContactPhone(data.repair?.contact_phone || data.contact_phone || data.host_phone || '');
        setContactEmail(data.repair?.contact_email || data.contact_email || data.host_email || '');
      })
      .catch(() => Toast.show({ type: 'error', text1: 'Could not load listing' }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!listing) return;
    setLocationAttempted(true);
    const locationError = !address.trim() ? 'Listing address is required.' : googleMapsUrlError(mapsUrl);
    if (locationError) { Toast.show({ type: 'error', text1: locationError }); return; }
    if (!title.trim() || !price || !district) {
      Toast.show({ type: 'error', text1: 'Please fill required fields' });
      return;
    }
    if (listing.category === 'repair' && (!serviceType || !contactPhone.trim())) {
      Toast.show({ type: 'error', text1: 'Service type and contact phone are required' });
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
        google_maps_url: mapsUrl.trim(),
        ...(listing.category === 'repair' && {
          service_type: serviceType,
          tagline: tagline.trim(),
          contact_phone: contactPhone.trim(),
          contact_email: contactEmail.trim(),
        }),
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

  const OptionPickerRow = ({
    label, options, value, onChange,
  }: {
    label: string;
    options: ReadonlyArray<{ value: string; label: string }>;
    value: string;
    onChange: (value: string) => void;
  }) => (
    <View style={styles.pickerWrap}>
      <Text style={styles.pickerLabel}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerRow}>
        {options.map((option) => (
          <TouchableOpacity
            key={option.value}
            style={[styles.chip, value === option.value && styles.chipActive]}
            onPress={() => onChange(option.value)}
          >
            <Text style={[styles.chipText, value === option.value && styles.chipTextActive]}>{option.label}</Text>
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
            <PickerRow
              label="Price Unit"
              options={listing.category === 'repair' ? REPAIR_PRICE_UNITS : PRICE_UNITS}
              value={priceUnit}
              onChange={setPriceUnit}
            />
            <PickerRow label="District *" options={SL_DISTRICTS} value={district} onChange={setDistrict} />
            <ListingLocationFields
              address={address}
              onAddressChange={setAddress}
              mapsUrl={mapsUrl}
              onMapsUrlChange={setMapsUrl}
              addressError={locationAttempted && !address.trim() ? 'Listing address is required.' : undefined}
              mapsError={locationAttempted ? googleMapsUrlError(mapsUrl) : undefined}
            />
            {listing.category === 'repair' && (
              <View style={styles.repairFields}>
                <OptionPickerRow label="Type of Service *" options={REPAIR_SERVICE_TYPES} value={serviceType} onChange={setServiceType} />
                <Input
                  label="Tagline"
                  value={tagline}
                  onChangeText={setTagline}
                  maxLength={200}
                  placeholder="A short line about your repair service"
                />
                <Input
                  label="Contact Phone *"
                  value={contactPhone}
                  onChangeText={setContactPhone}
                  keyboardType="phone-pad"
                  placeholder="+94 77 123 4567"
                />
                <Input
                  label="Contact Email"
                  value={contactEmail}
                  onChangeText={setContactEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="you@example.com"
                />
              </View>
            )}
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
  repairFields: { gap: Spacing.md },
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
