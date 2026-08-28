import React, { type ReactNode, useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  StyleSheet,
  View,
} from 'react-native';

interface AnimatedIconGlowProps {
  children: ReactNode;
  size: number;
  borderRadius: number;
}

/**
 * A lightweight green pulse for category icons. The icon itself stays still so
 * the effect does not make the controls harder to target or read.
 */
export function AnimatedIconGlow({ children, size, borderRadius }: AnimatedIconGlowProps) {
  const pulse = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(enabled);
      })
      .catch(() => undefined);

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setReduceMotion,
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    pulse.stopAnimation();

    if (reduceMotion) {
      pulse.setValue(0);
      return undefined;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [pulse, reduceMotion]);

  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.32, 0.06],
  });
  const glowScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1.02, 1.18],
  });

  return (
    <View style={{ width: size, height: size }}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.glow,
          {
            borderRadius: borderRadius + 3,
            opacity: glowOpacity,
            transform: [{ scale: glowScale }],
          },
        ]}
      />
      <View
        style={[
          styles.iconBorder,
          { width: size, height: size, borderRadius },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  glow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#86EFAC',
    borderColor: '#A7F3D0',
    borderWidth: 2,
  },
  iconBorder: {
    borderColor: '#BBF7D0',
    borderWidth: 1.5,
    shadowColor: '#6EE7A2',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.45,
    shadowRadius: 7,
    elevation: 3,
  },
});
