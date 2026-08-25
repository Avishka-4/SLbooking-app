import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function Index() {
  const router = useRouter();
  const opacity = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.96)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 320,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        damping: 18,
        stiffness: 150,
        mass: 0.8,
        useNativeDriver: true,
      }),
    ]).start();

    const navigationTimer = setTimeout(() => {
      router.replace('/(tabs)');
    }, 900);

    return () => clearTimeout(navigationTimer);
  }, [opacity, router, scale]);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" backgroundColor="#FFFFFF" />
      <Animated.View style={[styles.logoFrame, { opacity, transform: [{ scale }] }]}>
        <Image
          source={require('../assets/company-logo-splash.png')}
          style={styles.logo}
          contentFit="contain"
          accessibilityLabel="SLbooking"
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  logoFrame: {
    width: '92%',
  },
  logo: {
    width: '100%',
    aspectRatio: 963 / 684,
  },
});
