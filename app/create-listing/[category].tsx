import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { Storage } from '../../src/lib/storage';
import { isSupportedCategory } from '../../src/lib/config';
import { useAuth } from '../../src/context/AuthContext';
import { Input } from '../../src/components/ui/Input';
import { ListingLocationFields } from '../../src/components/ListingLocationFields';
import { googleMapsUrlError } from '../../src/lib/listingLocation';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import {
  SL_DISTRICTS, PROVINCES, PRICE_UNITS, REPAIR_PRICE_UNITS, REPAIR_SERVICE_TYPES,
  LAND_TYPES, DEED_TYPES, LIFESTYLE_SERVICES, BUSINESS_TYPES, INDUSTRIES, CATEGORY_LABELS,
} from '../../src/lib/constants';
import type { ListingCategory, ListingPayload } from '../../src/lib/types';

const Picker = ({
  label, options, value, onChange,
}: { label: string; options: string[]; value: string; onChange: (v: string) => void }) => (
  <View style={pickerStyles.wrap}>
    <Text style={pickerStyles.label}>{label}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={pickerStyles.row}>
      {options.map((opt) => (
        <TouchableOpacity
          key={opt}
          style={[pickerStyles.chip, value === opt && pickerStyles.chipActive]}
          onPress={() => onChange(value === opt ? '' : opt)}
        >
          <Text style={[pickerStyles.chipText, value === opt && pickerStyles.chipTextActive]}>{opt}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  </View>
);

const OptionPicker = ({
  label, options, value, onChange,
}: {
  label: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
}) => (
  <View style={pickerStyles.wrap}>
    <Text style={pickerStyles.label}>{label}</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={pickerStyles.row}>
      {options.map((option) => (
        <TouchableOpacity
          key={option.value}
          style={[pickerStyles.chip, value === option.value && pickerStyles.chipActive]}
          onPress={() => onChange(value === option.value ? '' : option.value)}
        >
          <Text style={[pickerStyles.chipText, value === option.value && pickerStyles.chipTextActive]}>
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  </View>
);

const pickerStyles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, color: Colors.text.primary },
  row: { gap: 8 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: Radius.full, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: FontSize.sm, color: Colors.text.secondary, fontWeight: FontWeight.medium },
  chipTextActive: { color: '#fff' },
});

export default function CreateListingScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const { user } = useAuth();
  const categorySupported = isSupportedCategory(category);
  const cat: ListingCategory = categorySupported ? category : 'repair';
  const priceUnits = cat === 'repair' ? REPAIR_PRICE_UNITS : PRICE_UNITS;

  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [priceUnit, setPriceUnit] = useState(priceUnits[0]);
  const [district, setDistrict] = useState('');
  const [province, setProvince] = useState('');
  const [address, setAddress] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [locationAttempted, setLocationAttempted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Category-specific fields
  const [landType, setLandType] = useState('');
  const [areaPerches, setAreaPerches] = useState('');
  const [roadAccess, setRoadAccess] = useState(false);
  const [deedType, setDeedType] = useState('');

  const [serviceType, setServiceType] = useState('');
  const [availability, setAvailability] = useState('');
  const [tagline, setTagline] = useState('');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [contactEmail, setContactEmail] = useState(user?.email || '');

  const [businessType, setBusinessType] = useState('');
  const [industry, setIndustry] = useState('');
  const [employees, setEmployees] = useState('');
  const [annualRevenue, setAnnualRevenue] = useState('');
  const [establishedYear, setEstablishedYear] = useState('');

  if (!user) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.authPrompt}>
          <Ionicons name="lock-closed-outline" size={48} color={Colors.primary} />
          <Text style={styles.authTitle}>Sign in to create a listing</Text>
          <Button title="Sign In" onPress={() => router.push('/(auth)/login')} />
        </View>
      </SafeAreaView>
    );
  }

  if (!categorySupported) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.authPrompt}>
          <Ionicons name="alert-circle-outline" size={48} color={Colors.warning} />
          <Text style={styles.authTitle}>This category is not available in the mobile app.</Text>
          <Text style={styles.hint}>Choose Repair Services, Lifestyle, Businesses or Lands.</Text>
          <Button title="Browse Categories" onPress={() => router.replace('/(tabs)/explore')} />
        </View>
      </SafeAreaView>
    );
  }

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 8,
    });
    if (result.canceled) return;
    const valid = result.assets.filter((asset) => {
      const type = asset.mimeType || 'image/jpeg';
      return ['image/jpeg', 'image/png', 'image/webp'].includes(type) && (!asset.fileSize || asset.fileSize <= 8 * 1024 * 1024);
    });
    if (valid.length !== result.assets.length) {
      Toast.show({ type: 'info', text1: 'Some photos were skipped', text2: 'Use JPG, PNG or WebP images up to 8 MB.' });
    }
    setImages((prev) => [...prev, ...valid].slice(0, 8));
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const uploadImages = async (): Promise<string[]> => {
    const urls: string[] = [];
    for (const [index, asset] of images.entries()) {
      const contentType = asset.mimeType || 'image/jpeg';
      const publicUrl = await api.upload.listingImage({
        uri: asset.uri,
        name: asset.fileName || asset.uri.split('/').pop() || `listing-${index + 1}.jpg`,
        type: contentType,
        size: asset.fileSize,
        file: asset.file,
      });
      if (!publicUrl) throw new Error(`Photo ${index + 1} could not be stored. Please choose it again.`);
      urls.push(publicUrl);
    }
    return urls;
  };

  const handleSubmit = async () => {
    setLocationAttempted(true);
    const locationError = !address.trim() ? 'Listing address is required.' : googleMapsUrlError(mapsUrl);
    if (locationError) { Toast.show({ type: 'error', text1: locationError }); return; }
    if (!title.trim()) { Toast.show({ type: 'error', text1: 'Title is required' }); return; }
    const normalizedPrice = price.replace(/,/g, '').trim();
    const numericPrice = Number(normalizedPrice);
    if (!normalizedPrice || !Number.isFinite(numericPrice) || numericPrice < 0) {
      Toast.show({ type: 'error', text1: 'Enter a valid price' });
      return;
    }
    if (!district) { Toast.show({ type: 'error', text1: 'District is required' }); return; }
    if (!province) { Toast.show({ type: 'error', text1: 'Province is required' }); return; }
    if (!description.trim()) { Toast.show({ type: 'error', text1: 'Description is required' }); return; }
    if (images.length === 0) { Toast.show({ type: 'error', text1: 'Add at least one listing photo' }); return; }
    if (cat === 'repair' && !serviceType) {
      Toast.show({ type: 'error', text1: 'Select a repair service type' });
      return;
    }
    if (cat === 'repair' && !contactPhone.trim()) {
      Toast.show({ type: 'error', text1: 'Contact phone is required' });
      return;
    }

    setLoading(true);
    try {
      setUploadingImages(true);
      const imageUrls = await uploadImages();
      setUploadingImages(false);

      const payload: ListingPayload = {
        category: cat,
        title: title.trim(),
        description: description.trim(),
        price: numericPrice,
        price_unit: priceUnit,
        district,
        province,
        address: address.trim(),
        google_maps_url: mapsUrl.trim(),
        images: imageUrls,
      };

      if (cat === 'repair') {
        payload.service_type = serviceType;
        payload.tagline = tagline.trim();
        payload.contact_phone = contactPhone.trim();
        payload.contact_email = contactEmail.trim();
      } else if (cat === 'land') {
        payload.land_type = landType;
        payload.area_perches = parseFloat(areaPerches) || 0;
        payload.road_access = roadAccess;
        payload.deed_type = deedType;
      } else if (cat === 'lifestyle') {
        payload.service_type = serviceType;
        payload.availability = availability.trim();
      } else if (cat === 'business') {
        payload.business_type = businessType;
        payload.industry = industry;
        payload.employees = parseInt(employees, 10) || 0;
        payload.annual_revenue = parseFloat(annualRevenue) || 0;
        payload.established_year = parseInt(establishedYear, 10) || 0;
      }

      const listing = await api.listings.create(payload);
      await Storage.saveCheckoutDraft({
        kind: 'listing', listingId: listing.id, category: cat,
        listingTitle: listing.title, createdAt: new Date().toISOString(),
      });
      Toast.show({ type: 'success', text1: 'Listing saved', text2: 'Choose a package and submit your bank receipt.' });
      router.replace({ pathname: '/checkout/listing', params: { listingId: listing.id, category: cat, title: listing.title } } as any);
    } catch (err: any) {
      Toast.show({ type: 'error', text1: 'Could not create listing', text2: err?.message });
    } finally {
      setLoading(false);
      setUploadingImages(false);
    }
  };

  const SectionTitle = ({ label }: { label: string }) => (
    <Text style={styles.sectionTitle}>{label}</Text>
  );

  const Toggle = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => (
    <TouchableOpacity style={styles.toggle} onPress={() => onChange(!value)}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <View style={[styles.toggleTrack, value && styles.toggleTrackOn]}>
        <View style={[styles.toggleThumb, value && styles.toggleThumbOn]} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.headerBar}>
          <Text style={styles.headerTitle}>
            List your {CATEGORY_LABELS[cat] || cat}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Images */}
          <View style={styles.section}>
            <SectionTitle label="Photos" />
            <Text style={styles.hint}>Add up to 8 photos. First photo will be cover.</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imagesRow}>
              {images.map((asset, idx) => (
                <View key={idx} style={styles.imageWrap}>
                  <Image source={{ uri: asset.uri }} style={styles.imagePreview} contentFit="cover" />
                  {idx === 0 && (
                    <View style={styles.coverBadge}><Text style={styles.coverText}>Cover</Text></View>
                  )}
                  <TouchableOpacity style={styles.removeImageBtn} onPress={() => removeImage(idx)}>
                    <Ionicons name="close-circle" size={22} color={Colors.destructive} />
                  </TouchableOpacity>
                </View>
              ))}
              {images.length < 8 && (
                <TouchableOpacity style={styles.addImageBtn} onPress={pickImages}>
                  <Ionicons name="camera-outline" size={28} color={Colors.primary} />
                  <Text style={styles.addImageText}>Add Photos</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>

          {/* Basic Info */}
          <View style={styles.section}>
            <SectionTitle label="Basic Information" />
            <Input
              label="Title"
              value={title}
              onChangeText={setTitle}
              placeholder={cat === 'repair' ? 'e.g., Professional AC Repair & Servicing' : 'Enter a clear listing title'}
              maxLength={200}
            />
            {cat === 'repair' && (
              <Input
                label="Tagline"
                value={tagline}
                onChangeText={setTagline}
                placeholder="e.g., Fast, certified and affordable same-day service"
                maxLength={200}
              />
            )}
            <Input
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Describe your listing in detail..."
              multiline
              numberOfLines={5}
              style={styles.textArea}
            />
          </View>

          {/* Pricing */}
          <View style={styles.section}>
            <SectionTitle label="Pricing" />
            <Input
              label="Price (LKR)"
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              placeholder="0"
              leftIcon={<Text style={styles.currency}>Rs.</Text>}
            />
            <Picker label="Price Unit" options={priceUnits} value={priceUnit} onChange={setPriceUnit} />
          </View>

          {/* Location */}
          <View style={styles.section}>
            <SectionTitle label="Location" />
            <Picker label="District *" options={SL_DISTRICTS} value={district} onChange={setDistrict} />
            <Picker label="Province *" options={PROVINCES} value={province} onChange={setProvince} />
            <ListingLocationFields
              address={address}
              onAddressChange={setAddress}
              mapsUrl={mapsUrl}
              onMapsUrlChange={setMapsUrl}
              addressError={locationAttempted && !address.trim() ? 'Listing address is required.' : undefined}
              mapsError={locationAttempted ? googleMapsUrlError(mapsUrl) : undefined}
            />
          </View>

          {/* Category-specific */}
          {cat === 'repair' && (
            <View style={styles.section}>
              <SectionTitle label="Repair Service Details" />
              <OptionPicker label="Type of Service *" options={REPAIR_SERVICE_TYPES} value={serviceType} onChange={setServiceType} />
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

          {cat === 'land' && (
            <View style={styles.section}>
              <SectionTitle label="Land Details" />
              <Picker label="Land Type" options={LAND_TYPES} value={landType} onChange={setLandType} />
              <Input label="Area (perches)" value={areaPerches} onChangeText={setAreaPerches} keyboardType="numeric" placeholder="0" />
              {Number(areaPerches) > 0 && (
                <Text style={styles.hint}>{(Number(areaPerches) / 160).toFixed(3).replace(/\.?0+$/, '')} acres · 1 acre = 160 perches</Text>
              )}
              <Picker label="Deed Type" options={DEED_TYPES} value={deedType} onChange={setDeedType} />
              <Toggle label="Road Access" value={roadAccess} onChange={setRoadAccess} />
            </View>
          )}

          {cat === 'lifestyle' && (
            <View style={styles.section}>
              <SectionTitle label="Service Details" />
              <Picker label="Service Type" options={LIFESTYLE_SERVICES} value={serviceType} onChange={setServiceType} />
              <Input label="Availability" value={availability} onChangeText={setAvailability} placeholder="e.g., Weekdays, 9 AM–5 PM" />
            </View>
          )}

          {cat === 'business' && (
            <View style={styles.section}>
              <SectionTitle label="Business Details" />
              <Picker label="Business Type" options={BUSINESS_TYPES} value={businessType} onChange={setBusinessType} />
              <Picker label="Industry" options={INDUSTRIES} value={industry} onChange={setIndustry} />
              <View style={styles.row2}>
                <View style={{ flex: 1 }}><Input label="Employees" value={employees} onChangeText={setEmployees} keyboardType="numeric" placeholder="0" /></View>
                <View style={{ flex: 1 }}><Input label="Established" value={establishedYear} onChangeText={setEstablishedYear} keyboardType="numeric" placeholder="2020" /></View>
              </View>
              <Input label="Annual Revenue (LKR)" value={annualRevenue} onChangeText={setAnnualRevenue} keyboardType="numeric" placeholder="0" />
            </View>
          )}

          <View style={styles.submitSection}>
            <Button
              title={uploadingImages ? 'Uploading images...' : 'Continue to Package'}
              onPress={handleSubmit}
              loading={loading}
              fullWidth
              size="lg"
              icon={<Ionicons name="checkmark-circle-outline" size={20} color="#fff" />}
            />
            <Text style={styles.submitNote}>
              Listing activation and expiry are applied only after the website team approves your bank transfer.
            </Text>
          </View>

          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  headerBar: {
    paddingHorizontal: Spacing.base, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text.primary },
  scroll: { paddingBottom: 40 },
  section: { padding: Spacing.base, gap: Spacing.md, borderBottomWidth: 1, borderBottomColor: Colors.border },
  sectionTitle: {
    fontSize: FontSize.base, fontWeight: FontWeight.bold,
    color: Colors.text.primary, marginBottom: 4,
  },
  hint: { fontSize: FontSize.xs, color: Colors.text.tertiary, marginTop: -8 },
  imagesRow: { gap: Spacing.sm, paddingRight: Spacing.sm },
  imageWrap: { position: 'relative', width: 100, height: 100 },
  imagePreview: { width: 100, height: 100, borderRadius: Radius.md },
  coverBadge: {
    position: 'absolute', top: 4, left: 4,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full, paddingHorizontal: 6, paddingVertical: 2,
  },
  coverText: { fontSize: 9, color: '#fff', fontWeight: FontWeight.bold },
  removeImageBtn: { position: 'absolute', top: -6, right: -6 },
  addImageBtn: {
    width: 100, height: 100, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.borderFocus,
    borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4,
    backgroundColor: Colors.primaryLighter,
  },
  addImageText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: FontWeight.semibold },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
  row2: { flexDirection: 'row', gap: Spacing.md },
  currency: { fontSize: FontSize.base, color: Colors.text.secondary, fontWeight: FontWeight.semibold },
  toggle: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 4,
  },
  toggleLabel: { fontSize: FontSize.base, color: Colors.text.primary },
  toggleTrack: {
    width: 48, height: 26, borderRadius: 13,
    backgroundColor: Colors.border, padding: 3,
  },
  toggleTrackOn: { backgroundColor: Colors.primary },
  toggleThumb: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: '#fff',
  },
  toggleThumbOn: { marginLeft: 22 },
  submitSection: { padding: Spacing.base, gap: Spacing.md },
  submitNote: { fontSize: FontSize.xs, color: Colors.text.tertiary, textAlign: 'center' },
  authPrompt: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 40 },
  authTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.bold, color: Colors.text.primary },
});
