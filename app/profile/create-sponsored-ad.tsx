import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import Toast from 'react-native-toast-message';
import { api } from '../../src/lib/mobileApi';
import { AD_PRICES } from '../../src/lib/constants';
import { BANK_DETAILS, CATEGORY_LABELS, resolveMediaUrl, SUPPORTED_CATEGORIES } from '../../src/lib/config';
import { useAuth } from '../../src/context/AuthContext';
import { Input } from '../../src/components/ui/Input';
import { Button } from '../../src/components/ui/Button';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { Colors, FontSize, FontWeight, Radius, Shadow, Spacing } from '../../src/lib/theme';
import type { LocalAsset } from '../../src/lib/types';

type AdType = 'image' | 'video';
type SubmissionStage = 'idle' | 'creative' | 'receipt' | 'ad' | 'payment' | 'attach' | 'error';

interface SubmissionCheckpoint {
  key: string;
  mediaUrl?: string;
  slipUrl?: string;
  adId?: string;
  adAttempted?: boolean;
  paymentRef?: string;
  paymentAttempted?: boolean;
  paymentCreated?: boolean;
}

const STAGE_LABELS: Record<Exclude<SubmissionStage, 'idle'>, string> = {
  creative: 'Uploading advertisement creative',
  receipt: 'Uploading bank-transfer receipt',
  ad: 'Creating your pending advertisement',
  payment: 'Recording your bank-transfer payment',
  attach: 'Linking payment and advertisement',
  error: 'Submission paused — tap submit to retry safely',
};

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp',
  pdf: 'application/pdf', mp4: 'video/mp4', mov: 'video/quicktime', avi: 'video/x-msvideo',
};

function inferMime(name: string | null | undefined, supplied: string | null | undefined, fallback: string) {
  const normalized = supplied?.trim().toLowerCase();
  if (normalized && normalized !== 'application/octet-stream') return normalized;
  const extension = name?.split('.').pop()?.toLowerCase() || '';
  return MIME_BY_EXTENSION[extension] || fallback;
}

function createMobilePaymentReference() {
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `SLB-MOB-${Date.now()}-${randomPart}`;
}

export default function CreateSponsoredAdScreen() {
  const { user, loading: authLoading } = useAuth();
  const [headline, setHeadline] = useState('');
  const [description, setDescription] = useState('');
  const [ctaText, setCtaText] = useState('Learn More');
  const [advertiserName, setAdvertiserName] = useState(user?.name || '');
  const [category, setCategory] = useState('Lifestyle');
  const [link, setLink] = useState('');
  const [adType, setAdType] = useState<AdType>('image');
  const [duration, setDuration] = useState<7 | 14>(7);
  const [creative, setCreative] = useState<LocalAsset | null>(null);
  const [receipt, setReceipt] = useState<LocalAsset | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissionStage, setSubmissionStage] = useState<SubmissionStage>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const checkpointRef = useRef<SubmissionCheckpoint | null>(null);
  const advertiserAutofilled = useRef(Boolean(user?.name));

  const amount = useMemo(() => AD_PRICES[adType][duration], [adType, duration]);

  useEffect(() => {
    if (!advertiserAutofilled.current && user?.name) {
      setAdvertiserName(user.name);
      advertiserAutofilled.current = true;
    }
  }, [user?.name]);

  const chooseCreative = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        quality: 0.9,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      const mediaType: AdType = asset.type === 'video' || asset.mimeType?.startsWith('video/') ? 'video' : 'image';
      const name = asset.fileName || (mediaType === 'image' ? 'advertisement.jpg' : 'advertisement.mp4');
      const type = inferMime(name, asset.mimeType, mediaType === 'image' ? 'image/jpeg' : 'video/mp4');
      const allowed = mediaType === 'image'
        ? ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(type)
        : ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/avi', 'video/msvideo'].includes(type);
      const maxSize = mediaType === 'image' ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
      if (!allowed || (asset.fileSize && asset.fileSize > maxSize)) {
        Toast.show({ type: 'error', text1: 'Unsupported creative', text2: mediaType === 'image' ? 'Use JPG, PNG or WebP up to 5 MB.' : 'Use MP4, MOV or AVI up to 50 MB.' });
        return;
      }
      checkpointRef.current = null;
      setSubmissionStage('idle');
      setAdType(mediaType);
      setCreative({ uri: asset.uri, name, type, size: asset.fileSize, file: asset.file });
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Could not open media library', text2: error?.message });
    }
  };

  const chooseReceipt = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const file = result.assets[0];
      if (file.size && file.size > 5 * 1024 * 1024) {
        Toast.show({ type: 'error', text1: 'Receipt is too large', text2: 'The maximum size is 5 MB.' });
        return;
      }
      checkpointRef.current = null;
      setSubmissionStage('idle');
      setReceipt({
        uri: file.uri,
        name: file.name,
        type: inferMime(file.name, file.mimeType, 'image/jpeg'),
        size: file.size,
        file: file.file,
      });
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Could not choose receipt', text2: error?.message });
    }
  };

  const submit = async () => {
    if (!headline.trim() || !description.trim() || !advertiserName.trim() || !creative || !receipt) {
      Toast.show({ type: 'error', text1: 'Complete the ad details, creative and receipt.' });
      return;
    }
    if (link && !/^https?:\/\//i.test(link.trim())) {
      Toast.show({ type: 'error', text1: 'Website link must start with http:// or https://' });
      return;
    }

    const campaign = {
      headline: headline.trim(),
      description: description.trim(),
      ctaText: ctaText.trim() || 'Learn More',
      advertiserName: advertiserName.trim(),
      category,
      link: link.trim() || null,
      adType,
      duration,
      amount,
      creativeUri: creative.uri,
      receiptUri: receipt.uri,
    };
    const checkpointKey = JSON.stringify(campaign);
    const checkpoint: SubmissionCheckpoint = checkpointRef.current?.key === checkpointKey
      ? checkpointRef.current
      : { key: checkpointKey };
    checkpointRef.current = checkpoint;

    setSubmitting(true);
    setUploadProgress(0);
    try {
      if (!checkpoint.mediaUrl) {
        setSubmissionStage('creative');
        checkpoint.mediaUrl = await api.upload.adMedia(creative, setUploadProgress);
      }
      const mediaUrl = checkpoint.mediaUrl;

      if (!checkpoint.slipUrl) {
        setSubmissionStage('receipt');
        setUploadProgress(0);
        checkpoint.slipUrl = await api.upload.receipt(receipt, setUploadProgress);
      }
      const slipUrl = checkpoint.slipUrl;

      if (!checkpoint.adId) {
        setSubmissionStage('ad');

        if (checkpoint.adAttempted) {
          const expectedMediaUrl = resolveMediaUrl(mediaUrl);
          const matchingAd = await api.ads.getMine()
            .then((items) => items.find((item) => (
              item.headline === campaign.headline
              && item.image_url === expectedMediaUrl
              && (item.status || 'pending') === 'pending'
            )))
            .catch(() => undefined);
          checkpoint.adId = matchingAd?.id;
        }

        if (!checkpoint.adId) {
          checkpoint.adAttempted = true;
          try {
            const ad = await api.ads.create({
              headline: campaign.headline,
              description: campaign.description,
              image_url: mediaUrl,
              cta_text: campaign.ctaText,
              advertiser_name: campaign.advertiserName,
              category: campaign.category,
              link: campaign.link,
            });
            checkpoint.adId = ad.id;
          } catch (createError) {
            // A timeout can occur after the server saved the record. Recover it
            // by its unique uploaded creative before offering a retry.
            const expectedMediaUrl = resolveMediaUrl(mediaUrl);
            const matchingAd = await api.ads.getMine()
              .then((items) => items.find((item) => (
                item.headline === campaign.headline
                && item.image_url === expectedMediaUrl
                && (item.status || 'pending') === 'pending'
              )))
              .catch(() => undefined);
            if (!matchingAd) throw createError;
            checkpoint.adId = matchingAd.id;
          }
        }
      }

      if (!checkpoint.paymentRef) checkpoint.paymentRef = createMobilePaymentReference();
      if (!checkpoint.paymentCreated) {
        setSubmissionStage('payment');

        if (checkpoint.paymentAttempted) {
          const matchingPayment = await api.payments.getAll()
            .then((items) => items.find((item) => item.payment_ref === checkpoint.paymentRef))
            .catch(() => undefined);
          checkpoint.paymentCreated = Boolean(matchingPayment);
        }

        if (!checkpoint.paymentCreated) {
          checkpoint.paymentAttempted = true;
          try {
            const payment = await api.payments.create({
              amount_lkr: campaign.amount,
              payment_method: 'bank_transfer',
              payment_ref: checkpoint.paymentRef,
              slip_url: slipUrl,
              ad_name: campaign.headline,
              ad_media_url: mediaUrl,
              ad_type: campaign.adType,
              ad_duration: campaign.duration,
            });
            checkpoint.paymentRef = payment.payment_ref || checkpoint.paymentRef;
            checkpoint.paymentCreated = true;
          } catch (paymentError) {
            // The client may lose the response after a successful insert. The
            // stable reference lets us find that payment without duplicating it.
            const matchingPayment = await api.payments.getAll()
              .then((items) => items.find((item) => item.payment_ref === checkpoint.paymentRef))
              .catch(() => undefined);
            if (!matchingPayment) throw paymentError;
            checkpoint.paymentCreated = true;
          }
        }
      }

      if (!checkpoint.adId || !checkpoint.paymentRef) {
        throw new Error('The advertisement submission is incomplete. Please try again.');
      }

      setSubmissionStage('attach');
      const attachment = await api.ads.attachPayment({
        id: checkpoint.adId,
        slip_url: slipUrl,
        payment_ref: checkpoint.paymentRef,
        amount_lkr: campaign.amount,
        duration_days: campaign.duration,
      });
      Toast.show({
        type: 'success',
        text1: 'Sponsored ad submitted',
        text2: attachment.compatibilityFallback
          ? 'Your receipt and selected duration were recorded with the payment and are pending approval.'
          : 'It will remain pending until website-admin approval.',
      });
      router.replace('/profile/manage-ads');
    } catch (error: any) {
      setSubmissionStage('error');
      Toast.show({
        type: 'error',
        text1: 'Could not finish sponsored ad',
        text2: error?.message || 'Check your connection and retry. Completed steps will not be repeated.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) return <LoadingSpinner fullScreen />;
  if (!user) return <SafeAreaView style={styles.center}><Button title="Sign in to advertise" onPress={() => router.replace('/(auth)/login')} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={styles.intro}><Text style={styles.eyebrow}>SPONSORED PLACEMENT</Text><Text style={styles.title}>Create a polished campaign</Text><Text style={styles.subtitle}>Active ads appear naturally in discovery after roughly five listings.</Text></View>

          <TouchableOpacity style={[styles.creative, creative && styles.creativeReady]} onPress={chooseCreative} disabled={submitting}>
            {creative && adType === 'image' ? <Image source={{ uri: creative.uri }} style={styles.preview} contentFit="cover" /> : (
              <View style={styles.creativeInner}><Ionicons name={creative ? 'videocam' : 'images-outline'} size={34} color={Colors.primary} /><Text style={styles.creativeTitle}>{creative ? creative.name : 'Choose poster or video'}</Text><Text style={styles.creativeHint}>Poster 5 MB max - Video 50 MB max</Text></View>
            )}
          </TouchableOpacity>

          <View style={[styles.card, Shadow.sm]}>
            <Text style={styles.cardTitle}>Campaign details</Text>
            <Input label="Headline *" value={headline} onChangeText={setHeadline} placeholder="Summer Offer" maxLength={120} editable={!submitting} />
            <Input label="Description *" value={description} onChangeText={setDescription} placeholder="Describe your offer" multiline numberOfLines={4} style={styles.textArea} editable={!submitting} />
            <Input label="Advertiser name *" value={advertiserName} onChangeText={setAdvertiserName} placeholder="Business Name" editable={!submitting} />
            <Input label="Call-to-action" value={ctaText} onChangeText={setCtaText} placeholder="Learn More" editable={!submitting} />
            <Input label="Website link" value={link} onChangeText={setLink} placeholder="https://example.com" autoCapitalize="none" keyboardType="url" editable={!submitting} />
            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              {SUPPORTED_CATEGORIES.map((item) => {
                const label = CATEGORY_LABELS[item];
                return <Chip key={item} label={label} active={category === label} disabled={submitting} onPress={() => setCategory(label)} />;
              })}
            </ScrollView>
          </View>

          <View style={[styles.card, Shadow.sm]}>
            <Text style={styles.cardTitle}>Placement package</Text>
            <Text style={styles.label}>Creative type</Text>
            <View style={styles.chips}><Chip label="Image" active={adType === 'image'} disabled={submitting} onPress={() => { if (!creative) setAdType('image'); }} /><Chip label="Video" active={adType === 'video'} disabled={submitting} onPress={() => { if (!creative) setAdType('video'); }} /></View>
            <Text style={styles.label}>Duration</Text>
            <View style={styles.chips}><Chip label="7 days" active={duration === 7} disabled={submitting} onPress={() => setDuration(7)} /><Chip label="14 days" active={duration === 14} disabled={submitting} onPress={() => setDuration(14)} /></View>
            <View style={styles.totalRow}><Text style={styles.totalLabel}>{adType === 'image' ? 'Image' : 'Video'} campaign - {duration} days</Text><Text style={styles.total}>Rs {amount.toLocaleString()}</Text></View>
          </View>

          <View style={[styles.bankCard, Shadow.sm]}>
            <View style={styles.bankTitleRow}><Ionicons name="business-outline" size={20} color={Colors.accent} /><Text style={styles.bankTitle}>Deposit to this account</Text></View>
            <Text style={styles.bankInstruction}>You must deposit Rs {amount.toLocaleString()} to the account below before uploading your receipt.</Text>
            <Info label="Account Number" value={BANK_DETAILS.account} /><Info label="Bank name and code" value={BANK_DETAILS.bank} /><Info label="Branch name and code" value={BANK_DETAILS.branch} />
            <Text style={styles.bankNote}>Deposit the exact amount shown for the selected advertisement package.</Text>
          </View>

          <TouchableOpacity style={[styles.receipt, receipt && styles.receiptReady]} onPress={chooseReceipt} disabled={submitting}>
            <Ionicons name={receipt ? 'checkmark-circle' : 'cloud-upload-outline'} size={27} color={receipt ? Colors.success : Colors.primary} />
            <View style={{ flex: 1 }}><Text style={styles.receiptTitle}>{receipt ? 'Receipt attached' : 'Attach payment receipt *'}</Text><Text style={styles.receiptHint} numberOfLines={1}>{receipt?.name || 'JPG, PNG, WebP or PDF - 5 MB max'}</Text></View>
          </TouchableOpacity>

          {submissionStage !== 'idle' && (
            <View style={[styles.stageCard, submissionStage === 'error' && styles.stageCardError]}>
              <Ionicons
                name={submissionStage === 'error' ? 'alert-circle-outline' : 'cloud-upload-outline'}
                size={21}
                color={submissionStage === 'error' ? Colors.destructive : Colors.primary}
              />
              <View style={styles.stageTextWrap}>
                <Text style={[styles.stageTitle, submissionStage === 'error' && styles.stageTitleError]}>
                  {STAGE_LABELS[submissionStage]}
                </Text>
                <Text style={styles.stageHint}>
                  {submissionStage === 'error'
                    ? 'Any completed upload or payment step is reused on retry.'
                    : submissionStage === 'creative' || submissionStage === 'receipt'
                      ? `${uploadProgress}% uploaded`
                      : 'Please keep this screen open.'}
                </Text>
                {(submissionStage === 'creative' || submissionStage === 'receipt') && (
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${uploadProgress}%` as `${number}%` }]} />
                  </View>
                )}
              </View>
            </View>
          )}

          <Button title={submissionStage === 'error' ? 'Retry Submission' : 'Submit Ad for Approval'} onPress={submit} loading={submitting} disabled={!creative || !receipt} fullWidth size="lg" />
          <Text style={styles.disclaimer}>Bank transfer only. Approval and rejection happen only in the website admin portal.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Chip({ label, active, disabled, onPress }: { label: string; active: boolean; disabled?: boolean; onPress: () => void }) {
  return <TouchableOpacity style={[styles.chip, active && styles.chipActive, disabled && styles.chipDisabled]} onPress={onPress} disabled={disabled}><Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text></TouchableOpacity>;
}
function Info({ label, value }: { label: string; value: string }) {
  return <View style={styles.infoRow}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background }, center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  content: { padding: Spacing.base, gap: Spacing.lg, paddingBottom: 60 }, intro: { gap: 5 }, eyebrow: { color: Colors.primary, fontSize: FontSize.xs, fontWeight: FontWeight.bold, letterSpacing: 1.2 },
  title: { color: Colors.text.primary, fontSize: FontSize['2xl'], fontWeight: FontWeight.extrabold }, subtitle: { color: Colors.text.secondary, fontSize: FontSize.sm, lineHeight: 20 },
  creative: { height: 190, borderRadius: Radius.xl, borderWidth: 1.5, borderColor: Colors.borderFocus, borderStyle: 'dashed', backgroundColor: Colors.primaryLighter, overflow: 'hidden' }, creativeReady: { borderStyle: 'solid' },
  creativeInner: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 }, creativeTitle: { color: Colors.text.primary, fontWeight: FontWeight.bold }, creativeHint: { color: Colors.text.tertiary, fontSize: FontSize.xs }, preview: { width: '100%', height: '100%' },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.xl, padding: Spacing.base, gap: Spacing.md }, cardTitle: { color: Colors.text.primary, fontSize: FontSize.md, fontWeight: FontWeight.bold }, textArea: { minHeight: 96, textAlignVertical: 'top' },
  label: { color: Colors.text.primary, fontSize: FontSize.sm, fontWeight: FontWeight.semibold }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chip: { borderWidth: 1.5, borderColor: Colors.border, backgroundColor: Colors.surface, borderRadius: Radius.full, paddingHorizontal: 14, paddingVertical: 8 },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary }, chipDisabled: { opacity: 0.6 }, chipText: { color: Colors.text.secondary, fontSize: FontSize.sm, fontWeight: FontWeight.medium }, chipTextActive: { color: '#fff' },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.primaryLighter, borderRadius: Radius.md, padding: 14 }, totalLabel: { color: Colors.text.secondary, fontSize: FontSize.sm }, total: { color: Colors.primaryDarker, fontSize: FontSize.xl, fontWeight: FontWeight.extrabold },
  bankCard: { backgroundColor: Colors.primaryDarker, borderRadius: Radius.xl, padding: 17, gap: 11 }, bankTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 }, bankTitle: { color: '#fff', fontWeight: FontWeight.bold, fontSize: FontSize.base },
  bankInstruction: { color: '#fff', fontSize: FontSize.sm, lineHeight: 20, fontWeight: FontWeight.semibold }, bankNote: { color: 'rgba(255,255,255,0.72)', fontSize: FontSize.xs, lineHeight: 18 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 }, infoLabel: { color: 'rgba(255,255,255,0.65)', fontSize: FontSize.sm }, infoValue: { flex: 1, color: '#fff', textAlign: 'right', fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  receipt: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: Colors.borderFocus }, receiptReady: { backgroundColor: Colors.successLight, borderStyle: 'solid' },
  receiptTitle: { color: Colors.text.primary, fontWeight: FontWeight.bold, fontSize: FontSize.sm }, receiptHint: { color: Colors.text.tertiary, fontSize: FontSize.xs, marginTop: 2 },
  stageCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, padding: 14, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.borderFocus, backgroundColor: Colors.primaryLighter },
  stageCardError: { borderColor: Colors.destructive, backgroundColor: Colors.destructiveLight }, stageTextWrap: { flex: 1, gap: 4 },
  stageTitle: { color: Colors.primaryDarker, fontSize: FontSize.sm, fontWeight: FontWeight.bold }, stageTitleError: { color: Colors.destructive }, stageHint: { color: Colors.text.secondary, fontSize: FontSize.xs, lineHeight: 17 },
  progressTrack: { height: 5, borderRadius: Radius.full, overflow: 'hidden', backgroundColor: Colors.border, marginTop: 4 }, progressFill: { height: '100%', borderRadius: Radius.full, backgroundColor: Colors.primary },
  disclaimer: { color: Colors.text.tertiary, textAlign: 'center', fontSize: FontSize.xs, lineHeight: 18 },
});
