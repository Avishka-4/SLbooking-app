import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Toast from 'react-native-toast-message';
import { Input } from '../src/components/ui/Input';
import { Button } from '../src/components/ui/Button';
import { Colors, FontSize, FontWeight, Spacing, Radius, Shadow } from '../src/lib/theme';

const SUPPORT_OPTIONS = [
  {
    icon: 'mail-outline' as const,
    title: 'Email Support',
    subtitle: 'support@slbooking.lk',
    action: () => Linking.openURL('mailto:support@slbooking.lk'),
    color: Colors.info,
  },
  {
    icon: 'call-outline' as const,
    title: 'Phone Support',
    subtitle: '+94 11 234 5678',
    action: () => Linking.openURL('tel:+94112345678'),
    color: Colors.success,
  },
  {
    icon: 'logo-whatsapp' as const,
    title: 'WhatsApp',
    subtitle: 'Chat with us',
    action: () => Linking.openURL('https://wa.me/94770000000'),
    color: '#25d366',
  },
];

export default function SupportScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      Toast.show({ type: 'error', text1: 'Please fill all fields' });
      return;
    }
    setSending(true);
    try {
      await Linking.openURL(
        `mailto:support@slbooking.lk?subject=Support Request from ${encodeURIComponent(name)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`
      );
      setName(''); setEmail(''); setMessage('');
      Toast.show({ type: 'success', text1: 'Message prepared!', text2: 'Your email app will open.' });
    } catch {
      Toast.show({ type: 'error', text1: 'Could not open email' });
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <LinearGradient colors={[Colors.primaryLighter, Colors.background]} style={styles.hero}>
            <View style={styles.heroIcon}>
              <Ionicons name="headset" size={36} color={Colors.primary} />
            </View>
            <Text style={styles.heroTitle}>We're here to help</Text>
            <Text style={styles.heroSub}>Our team typically responds within 24 hours</Text>
          </LinearGradient>

          {/* Quick Contact */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quick Contact</Text>
            <View style={styles.optionsRow}>
              {SUPPORT_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt.title}
                  style={[styles.optionCard, Shadow.sm]}
                  onPress={opt.action}
                  activeOpacity={0.8}
                >
                  <View style={[styles.optionIcon, { backgroundColor: `${opt.color}20` }]}>
                    <Ionicons name={opt.icon} size={22} color={opt.color} />
                  </View>
                  <Text style={styles.optionTitle}>{opt.title}</Text>
                  <Text style={styles.optionSub}>{opt.subtitle}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Contact Form */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Send us a message</Text>
            <View style={[styles.formCard, Shadow.sm]}>
              <Input
                label="Your Name"
                value={name}
                onChangeText={setName}
                placeholder="Kamal Perera"
                leftIcon={<Ionicons name="person-outline" size={20} color={Colors.text.tertiary} />}
              />
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@example.com"
                leftIcon={<Ionicons name="mail-outline" size={20} color={Colors.text.tertiary} />}
              />
              <Input
                label="Message"
                value={message}
                onChangeText={setMessage}
                multiline
                numberOfLines={5}
                placeholder="Describe your issue or question..."
                style={{ minHeight: 120, textAlignVertical: 'top' }}
              />
              <Button
                title="Send Message"
                onPress={handleSend}
                loading={sending}
                fullWidth
                icon={<Ionicons name="send-outline" size={16} color="#fff" />}
              />
            </View>
          </View>

          {/* Business Hours */}
          <View style={styles.section}>
            <View style={[styles.hoursCard, Shadow.sm]}>
              <Ionicons name="time-outline" size={22} color={Colors.primary} />
              <View>
                <Text style={styles.hoursTitle}>Business Hours</Text>
                <Text style={styles.hours}>Monday – Friday: 9:00 AM – 6:00 PM</Text>
                <Text style={styles.hours}>Saturday: 9:00 AM – 2:00 PM</Text>
                <Text style={styles.hours}>Sunday: Closed</Text>
              </View>
            </View>
          </View>

          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: {},
  hero: { alignItems: 'center', gap: 10, paddingVertical: 32 },
  heroIcon: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center',
    ...Shadow.sm,
  },
  heroTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.extrabold, color: Colors.text.primary },
  heroSub: { fontSize: FontSize.sm, color: Colors.text.secondary },
  section: { padding: Spacing.base, gap: Spacing.md },
  sectionTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, color: Colors.text.primary },
  optionsRow: { flexDirection: 'row', gap: Spacing.sm },
  optionCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: 14,
    alignItems: 'center', gap: 6,
  },
  optionIcon: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  optionTitle: { fontSize: FontSize.xs, fontWeight: FontWeight.bold, color: Colors.text.primary, textAlign: 'center' },
  optionSub: { fontSize: 10, color: Colors.text.tertiary, textAlign: 'center' },
  formCard: { backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base, gap: Spacing.md },
  hoursCard: {
    flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start',
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.base,
  },
  hoursTitle: { fontSize: FontSize.base, fontWeight: FontWeight.bold, color: Colors.text.primary, marginBottom: 6 },
  hours: { fontSize: FontSize.sm, color: Colors.text.secondary, marginBottom: 2 },
});
