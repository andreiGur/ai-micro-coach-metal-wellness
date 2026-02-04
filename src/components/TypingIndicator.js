import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, COACH_NAME } from '../utils/constants';

export const TypingIndicator = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateDot = (anim, delay) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      );
    };

    const loop1 = animateDot(dot1, 0);
    const loop2 = animateDot(dot2, 150);
    const loop3 = animateDot(dot3, 300);

    loop1.start();
    loop2.start();
    loop3.start();

    return () => {
      loop1.stop();
      loop2.stop();
      loop3.stop();
    };
  }, [dot1, dot2, dot3]);

  const opacity1 = dot1.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
  const opacity2 = dot2.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });
  const opacity3 = dot3.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] });

  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <Text style={styles.label}>{COACH_NAME} is typing</Text>
        <View style={styles.dots}>
          <Animated.Text style={[styles.dot, { opacity: opacity1 }]}>.</Animated.Text>
          <Animated.Text style={[styles.dot, { opacity: opacity2 }]}>.</Animated.Text>
          <Animated.Text style={[styles.dot, { opacity: opacity3 }]}>.</Animated.Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    marginVertical: 4,
    marginHorizontal: 16,
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundLight,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    maxWidth: '80%',
  },
  label: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  dots: {
    flexDirection: 'row',
    marginLeft: 2,
  },
  dot: {
    fontSize: 16,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
});
