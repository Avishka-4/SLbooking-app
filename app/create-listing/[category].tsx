import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/api';
import { useAuth } from '../../src/context/AuthContext';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../../src/lib/theme';
import {
  SL_DISTRICTS, PRICE_UNITS, PROPERTY_TYPES, VEHICLE_TYPES,
  FUEL_TYPES, TRANSMISSION_TYPES, VEHICLE_CONDITIONS, LAND_TYPES,
  DEED_TYPES, LIFESTYLE_SERVICES, TUTORING_SUBJECTS, TUTORING_LEVELS,
  CATEGORY_LABELS,
} from '../../src/lib/constants';
import type { ListingCategory } from '../../src/lib/types';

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
  const cat = (category || 'rental') as ListingCategory;

  const [images, setImages] = useState<string[]>([]);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [priceUnit, setPriceUnit] = useState(PRICE_UNITS[0]);
  const [district, setDistrict] = useState('');
  const [province, setProvince] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  // Category-specific fields
  const [propertyType, setPropertyType] = useState('');
  const [bedrooms, setBedrooms] = useState('');
  const [bathrooms, setBathrooms] = useState('');
  const [areaSqft, setAreaSqft] = useState('');
  const [furnished, setFurnished] = useState(false);
  const [parking, setParking] = useState(false);

  const [vehicleType, setVehicleType] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');
  const [mileage, setMileage] = useState('');
  const [fuelType, setFuelType] = useState('');
  const [transmission, setTransmission] = useState('');
  const [condition, setCondition] = useState('');

  const [landType, setLandType] = useState('');
  const [areaPerches, setAreaPerches] = useState('');
  const [roadAccess, setRoadAccess] = useState(false);
  const [deedType, setDeedType] = useState('');

  const [serviceType, setServiceType] = useState('');
  const [subject, setSubject] = useState('');
  const [level, setLevel] = useState('');
  const [mode, setMode] = useState('');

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

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 8,
    });
    if (result.canceled) return;
    const uris = result.assets.map((a) => a.uri);
    setImages((prev) => [...prev, ...uris].slice(0, 8));
  };

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const uploadImages = async (): Promise<string[]> => {
    const urls: string[] = [];
    for (const uri of images) {
      try {
        const filename = uri.split('/').pop() || 'image.jpg';
        const { upload_url, public_url } = await api.upload.presign(filename, 'image/jpeg', 'listing');
        const blob = await fetch(uri).then((r) => r.blob());
        await api.upload.uploadToS3(upload_url, blob, 'image/jpeg');
        urls.push(public_url);
      } catch {
        // skip failed uploads
      }
    }
    return urls;
  };

  const handleSubmit = async () => {
    if (!title.trim()) { Toast.show({ type: 'error', text1: 'Title is required' }); return; }
    if (!price) { Toast.show({ type: 'error', text1: 'Price is required' }); return; }
    if (!district) { Toast.show({ type: 'error', text1: 'District is required' }); return; }
    if (!description.trim()) { Toast.show({ type: 'error', text1: 'Description is required' }); return; }

    setLoading(true);
    try {
      let imageUrls = uploadedUrls;
      if (images.length > 0) {
        setUploadingImages(true);
        imageUrls = await uploadImages();
        setUploadingImages(false);
      }

      const payload: Record<string, unknown> = {
        category: cat,
        title: title.trim(),
        description: description.trim(),
        price: parseFloat(price),
        price_unit: priceUnit,
        district,
        province,
        address: address.trim(),
        images: imageUrls.map((url, i) => ({ url, sort_order: i })),
      };

      if (cat === 'rental') {
        payload.property_type = propertyType;
        payload.bedrooms = parseInt(bedrooms) || 0;
        payload.bathrooms = parseInt(bathrooms) || 0;
        payload.area_sqft = parseFloat(areaSqft) || 0;
        payload.furnished = furnished;
        payload.parking = parking;
      } else if (cat === 'vehicle') {
        payload.vehicle_type = vehicleType;
        payload.make = make;
        payload.model = model;
        payload.year = parseInt(year) || 0;
        payload.mileage_km = parseInt(mileage) || 0;
        payload.fuel_type = fuelType;
        payload.transmission = transmission;
        payload.condition = condition;
      } else if (cat === 'land') {
        payload.land_type = landType;
        payload.area_perches = parseFloat(areaPerches) || 0;
        payload.road_access = roadAccess;
        payload.deed_type = deedType;
      } else if (cat === 'lifestyle') {
        payload.service_type = serviceType;
      } else if (cat === 'tutoring') {
        payload.subject = subject;
        payload.level = level;
        payload.mode = mode;
      }

      const listing = await api.listings.create(payload);
      Toast.show({ type: 'success', text1: 'Listing created!', text2: 'It will be reviewed shortly.' });
      router.replace(`/listing/${listing.id}`);
    } catch (err: any) {
      Toast.show({ type: 'error', text1: err?.response?.data?.message || 'Could not create listing' });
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
              {images.map((uri, idx) => (
                <View key={idx} style={styles.imageWrap}>
                  <Image source={{ uri }} style={styles.imagePreview} contentFit="cover" />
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
              placeholder={`e.g., Modern 3-bedroom apartment in Colombo 7`}
              maxLength={200}
            />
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
            <Picker label="Price Unit" options={PRICE_UNITS} value={priceUnit} onChange={setPriceUnit} />
          </View>

          {/* Location */}
          <View style={styles.section}>
            <SectionTitle label="Location" />
            <Picker label="District *" options={SL_DISTRICTS} value={district} onChange={setDistrict} />
            <Input
              label="Address"
              value={address}
              onChangeText={setAddress}
              placeholder="Street address or landmark"
            />
          </View>

          {/* Category-specific */}
          {cat === 'rental' && (
            <View style={styles.section}>
              <SectionTitle label="Property Details" />
              <Picker label="Property Type" options={PROPERTY_TYPES} value={propertyType} onChange={setPropertyType} />
              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Input label="Bedrooms" value={bedrooms} onChangeText={setBedrooms} keyboardType="numeric" placeholder="0" />
                </View>
                <View style={{ flex: 1 }}>
                  <Input label="Bathrooms" value={bathrooms} onChangeText={setBathrooms} keyboardType="numeric" placeholder="0" />
                </View>
              </View>
              <Input label="Area (sqft)" value={areaSqft} onChangeText={setAreaSqft} keyboardType="numeric" placeholder="0" />
              <Toggle label="Furnished" value={furnished} onChange={setFurnished} />
              <Toggle label="Parking Available" value={parking} onChange={setParking} />
            </View>
          )}

          {cat === 'vehicle' && (
            <View style={styles.section}>
              <SectionTitle label="Vehicle Details" />
              <Picker label="Vehicle Type" options={VEHICLE_TYPES} value={vehicleType} onChange={setVehicleType} />
              <View style={styles.row2}>
                <View style={{ flex: 1 }}><Input label="Make" value={make} onChangeText={setMake} placeholder="Toyota" /></View>
                <View style={{ flex: 1 }}><Input label="Model" value={model} onChangeText={setModel} placeholder="Corolla" /></View>
              </View>
              <View style={styles.row2}>
                <View style={{ flex: 1 }}><Input label="Year" value={year} onChangeText={setYear} keyboardType="numeric" placeholder="2020" /></View>
                <View style={{ flex: 1 }}><Input label="Mileage (km)" value={mileage} onChangeText={setMileage} keyboardType="numeric" placeholder="50000" /></View>
              </View>
              <Picker label="Fuel Type" options={FUEL_TYPES} value={fuelType} onChange={setFuelType} />
              <Picker label="Transmission" options={TRANSMISSION_TYPES} value={transmission} onChange={setTransmission} />
              <Picker label="Condition" options={VEHICLE_CONDITIONS} value={condition} onChange={setCondition} />
            </View>
          )}

          {cat === 'land' && (
            <View style={styles.section}>
              <SectionTitle label="Land Details" />
              <Picker label="Land Type" options={LAND_TYPES} value={landType} onChange={setLandType} />
              <Input label="Area (perches)" value={areaPerches} onChangeText={setAreaPerches} keyboardType="numeric" placeholder="0" />
              <Picker label="Deed Type" options={DEED_TYPES} value={deedType} onChange={setDeedType} />
              <Toggle label="Road Access" value={roadAccess} onChange={setRoadAccess} />
            </View>
          )}

          {cat === 'lifestyle' && (
            <View style={styles.section}>
              <SectionTitle label="Service Details" />
              <Picker label="Service Type" options={LIFESTYLE_SERVICES} value={serviceType} onChange={setServiceType} />
            </View>
          )}

          {cat === 'tutoring' && (
            <View style={styles.section}>
              <SectionTitle label="Tutoring Details" />
              <Picker label="Subject" options={TUTORING_SUBJECTS} value={subject} onChange={setSubject} />
              <Picker label="Level" options={TUTORING_LEVELS} value={level} onChange={setLevel} />
              <Picker label="Mode" options={['online', 'in-person', 'both']} value={mode} onChange={setMode} />
            </View>
          )}

          <View style={styles.submitSection}>
            <Button
              title={uploadingImages ? 'Uploading images...' : 'Publish Listing'}
              onPress={handleSubmit}
              loading={loading}
              fullWidth
              size="lg"
              icon={<Ionicons name="checkmark-circle-outline" size={20} color="#fff" />}
            />
            <Text style={styles.submitNote}>
              Your listing will be reviewed and activated within 24 hours.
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
