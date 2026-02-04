import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableWithoutFeedback, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, COACH_NAME } from '../utils/constants';
import { formatFriendlyTime } from '../utils/helpers';

const TYPEWRITER_CHAR_MS = 35;

export const ChatBubble = ({ message, isUser = false, onLongPress, messageId, timestamp }) => {
  const translateY = useRef(new Animated.Value(8)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [visibleLength, setVisibleLength] = useState(isUser ? message.length : 0);
  const typewriterDone = useRef(false);

  useEffect(() => {
    if (messageId) typewriterDone.current = false;
    setVisibleLength(isUser ? message.length : 0);
  }, [messageId, message, isUser]);

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start();

    Animated.timing(opacity, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [translateY, opacity]);

  useEffect(() => {
    if (isUser || visibleLength >= message.length) {
      if (!isUser) typewriterDone.current = true;
      return;
    }
    const t = setTimeout(() => {
      setVisibleLength((prev) => {
        const next = Math.min(prev + 1, message.length);
        if (next >= message.length) typewriterDone.current = true;
        return next;
      });
    }, TYPEWRITER_CHAR_MS);
    return () => clearTimeout(t);
  }, [isUser, message.length, visibleLength]);

  const displayText = isUser ? message : message.slice(0, visibleLength);

  return (
    <TouchableWithoutFeedback
      onLongPress={() => onLongPress && onLongPress(messageId)}
      delayLongPress={500}
    >
      <Animated.View
        style={[
          styles.container,
          isUser ? styles.userBubble : styles.coachBubble,
          { opacity, transform: [{ translateY }] },
        ]}
      >
        {!isUser && (
          <View style={styles.coachHeader}>
            <Ionicons name="leaf" size={14} color={COLORS.primary} style={styles.coachIcon} />
            <Text style={styles.coachName}>{COACH_NAME}</Text>
          </View>
        )}
        <Text
          style={[
            styles.text,
            isUser ? styles.userText : styles.coachText,
          ]}
        >
          {displayText}
        </Text>
        {timestamp && (
          <Text style={[styles.time, isUser ? styles.timeUser : styles.timeCoach]}>
            {formatFriendlyTime(timestamp)}
          </Text>
        )}
      </Animated.View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginVertical: 4,
    marginHorizontal: 16,
  },
  userBubble: {
    backgroundColor: COLORS.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  coachBubble: {
    backgroundColor: '#F0F7F0', // subtle green tint – distinct from user
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  coachHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  coachIcon: {
    marginRight: 4,
  },
  coachName: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.primary,
  },
  text: {
    fontSize: 16,
    lineHeight: 22,
  },
  userText: {
    color: COLORS.textLight,
  },
  coachText: {
    color: COLORS.text,
  },
  time: {
    fontSize: 11,
    marginTop: 4,
  },
  timeUser: {
    color: 'rgba(255,255,255,0.8)',
  },
  timeCoach: {
    color: COLORS.textSecondary,
  },
});

