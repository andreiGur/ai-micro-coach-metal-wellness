import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../utils/constants';
import { storageService } from '../services/storageService';

const ANIM_MS = 1200;
const GREETING_MS = 900;

export const LaunchScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [showGreeting, setShowGreeting] = useState(false);

  const scale = useRef(new Animated.Value(0.92)).current;
  const floatY = useRef(new Animated.Value(8)).current;
  const iconOpacity = useRef(new Animated.Value(0)).current;
  const greetingOpacity = useRef(new Animated.Value(0)).current;

  const greetingText = useMemo(() => {
    const safe = (name || '').trim();
    return safe ? `Hi ${safe}` : 'Hi';
  }, [name]);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      // Always start a fresh dialog on app launch
      await storageService.clearChatHistory();

      const profile = await storageService.getUserProfile();
      if (!cancelled) setName(profile?.name || '');

      Animated.parallel([
        Animated.timing(iconOpacity, {
          toValue: 1,
          duration: 260,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 520,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(floatY, {
              toValue: -4,
              duration: 900,
              useNativeDriver: true,
            }),
            Animated.timing(floatY, {
              toValue: 8,
              duration: 900,
              useNativeDriver: true,
            }),
          ])
        ),
      ]).start();

      await new Promise((r) => setTimeout(r, ANIM_MS));
      if (cancelled) return;

      setShowGreeting(true);
      Animated.timing(greetingOpacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }).start();

      await new Promise((r) => setTimeout(r, GREETING_MS));
      if (cancelled) return;

      navigation.replace('Main', {
        screen: 'Chat',
        params: { freshStart: true },
      });
    };

    run();
    return () => {
      cancelled = true;
    };
  }, [navigation, floatY, greetingOpacity, iconOpacity, scale]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.iconWrap, { opacity: iconOpacity, transform: [{ translateY: floatY }, { scale }] }]}>
        <Ionicons name="leaf" size={48} color={COLORS.primary} />
      </Animated.View>

      {showGreeting && (
        <Animated.Text style={[styles.greeting, { opacity: greetingOpacity }]}>
          {greetingText}
        </Animated.Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 92,
    height: 92,
    borderRadius: 28,
    backgroundColor: '#F0F7F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  greeting: {
    marginTop: 16,
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },
});

