import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { AuthProvider } from '../src/context/AuthContext';
import { LikedPostsProvider } from '../src/context/LikedPostsContext';
import { Colors } from '../src/lib/theme';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <LikedPostsProvider>
            <StatusBar style="dark" backgroundColor={Colors.background} />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
              <Stack.Screen
                name="listing/[id]"
                options={{
                  headerShown: true,
                  headerTitle: '',
                  headerTransparent: true,
                  headerTintColor: Colors.text.primary,
                }}
              />
              <Stack.Screen
                name="conversation/[id]"
                options={{ headerShown: true, headerTitle: 'Chat', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="create-listing/index"
                options={{ headerShown: true, headerTitle: 'Choose Category', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="create-listing/[category]"
                options={{ headerShown: true, headerTitle: 'Create Listing', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="edit-listing/[id]"
                options={{ headerShown: true, headerTitle: 'Edit Listing', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="profile/edit"
                options={{ headerShown: true, headerTitle: 'Edit Profile', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="profile/liked-posts"
                options={{ headerShown: true, headerTitle: 'Saved Listings', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="profile/payments"
                options={{ headerShown: true, headerTitle: 'Payment History', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="profile/hosted-by-me"
                options={{ headerShown: true, headerTitle: 'My Listings', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="profile/manage-ads"
                options={{ headerShown: true, headerTitle: 'Manage Ads', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="profile/create-sponsored-ad"
                options={{ headerShown: true, headerTitle: 'Create Ad', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="messages/new"
                options={{ headerShown: true, headerTitle: '', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="user/[id]"
                options={{ headerShown: true, headerTitle: 'Profile', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="checkout/listing"
                options={{ headerShown: true, headerTitle: 'Listing Payment', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="stories/index"
                options={{ headerShown: true, headerTitle: 'Community Stories', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="stories/[id]"
                options={{ headerShown: true, headerTitle: 'Story', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="stories/create"
                options={{ headerShown: true, headerTitle: 'Share Story', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="ad-pricing"
                options={{ headerShown: true, headerTitle: 'Ad Packages', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="faqs"
                options={{ headerShown: true, headerTitle: 'FAQs', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="support"
                options={{ headerShown: true, headerTitle: 'Support', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="legal/[slug]"
                options={{ headerShown: true, headerTitle: 'Policies', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen name="+not-found" />
            </Stack>
            <Toast />
          </LikedPostsProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
