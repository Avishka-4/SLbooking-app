import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import Toast from 'react-native-toast-message';
import { AuthProvider } from '../src/context/AuthContext';
import { LikedPostsProvider } from '../src/context/LikedPostsContext';
import { Colors } from '../src/lib/theme';
import AppSplashScreen from '../src/components/SplashScreen';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <LikedPostsProvider>
            <StatusBar style={showSplash ? 'light' : 'dark'} backgroundColor={showSplash ? '#10b981' : Colors.background} />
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
                name="profile/create-ad"
                options={{ headerShown: true, headerTitle: 'Create Ad', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
              />
              <Stack.Screen
                name="profile/tutoring-subscription"
                options={{ headerShown: true, headerTitle: 'Tutoring Subscription', headerTintColor: Colors.text.primary, headerStyle: { backgroundColor: Colors.surface } }}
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
              <Stack.Screen name="+not-found" />
            </Stack>
            <Toast />
            {showSplash && <AppSplashScreen onFinish={() => setShowSplash(false)} />}
          </LikedPostsProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
