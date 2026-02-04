import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { ChatBubble } from '../components/ChatBubble';
import { TaskCard } from '../components/TaskCard';
import { TypingIndicator } from '../components/TypingIndicator';
import { COLORS } from '../utils/constants';

const MIN_TYPING_DELAY_MS = 1200;
import { getCoachResponse } from '../services/aiService';
import { storageService } from '../services/storageService';
import { useMoodTracker } from '../hooks/useMoodTracker';

export const DailyChatScreen = ({ navigation }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentExercise, setCurrentExercise] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [exerciseCompleted, setExerciseCompleted] = useState(false);
  const scrollViewRef = useRef();
  const { saveMood } = useMoodTracker();

  useEffect(() => {
    loadUserProfile();
  }, []);

  // Listen for when screen comes into focus (after returning from exercise)
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // If we have a current exercise and we're returning from Exercise screen,
      // assume it was completed
      if (currentExercise) {
        handleExerciseCompleted();
      }
    });

    return unsubscribe;
  }, [navigation, currentExercise]);

  const loadUserProfile = async () => {
    const profile = await storageService.getUserProfile();
    setUserProfile(profile);
  };

  useEffect(() => {
    // Show welcome message if no messages and profile is loaded
    if (messages.length === 0 && userProfile) {
      const welcomeMsg = {
        id: 'welcome',
        text: `Hi ${userProfile.name || 'there'}! 👋 How are you feeling today?`,
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      setMessages([welcomeMsg]);
    }
  }, [userProfile]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      text: text.trim(),
      isUser: true,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    await storageService.saveChatMessage(text.trim(), true);
    setInput('');
    setLoading(true);
    const startTime = Date.now();

    try {
      const aiResponse = await getCoachResponse(text.trim(), userProfile, messages);

      const elapsed = Date.now() - startTime;
      if (elapsed < MIN_TYPING_DELAY_MS) {
        await new Promise((r) => setTimeout(r, MIN_TYPING_DELAY_MS - elapsed));
      }

      const responseMessage = {
        id: (Date.now() + 1).toString(),
        text: aiResponse.response,
        isUser: false,
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, responseMessage]);
      await storageService.saveChatMessage(aiResponse.response, false);

      if (aiResponse.exercise && aiResponse.exercise.length > 20) {
        setCurrentExercise(aiResponse.exercise);
      } else {
        setCurrentExercise(null);
      }
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        text: "I'm having trouble connecting right now. Please try again in a moment.",
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => sendMessage(input);

  const QUICK_REPLIES = [
    { id: 'more', label: 'Tell me more' },
    { id: 'better', label: 'I feel better' },
    { id: 'exercise', label: 'Suggest an exercise' },
  ];

  const handleQuickReply = (label) => {
    sendMessage(label);
  };

  const lastMessage = messages[messages.length - 1];
  const showQuickReplies = !loading && lastMessage && !lastMessage.isUser && messages.length > 1;

  const handleStartExercise = () => {
    setExerciseCompleted(false);
    navigation.navigate('Exercise', { 
      exercise: currentExercise,
    });
  };

  const handleExerciseCompleted = async () => {
    if (!currentExercise) return; // Safety check
    
    // Clear the exercise card
    setCurrentExercise(null);
    setExerciseCompleted(false);

    // Add a message about completing the exercise
    const completionMessage = {
      id: Date.now().toString(),
      text: "Great job completing the exercise! 🎉 How do you feel now?",
      isUser: false,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, completionMessage]);
    await storageService.saveChatMessage(completionMessage.text, false);
    
    // Scroll to bottom to show the new message
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleDeleteMessage = (messageId) => {
    // Don't allow deleting welcome message
    if (messageId === 'welcome') {
      return;
    }

    Alert.alert(
      'Delete Message',
      'Are you sure you want to delete this message?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await storageService.deleteChatMessage(messageId);
            if (success) {
              setMessages((prev) => prev.filter((msg) => msg.id !== messageId));
            }
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <ScrollView
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((message) => (
          <ChatBubble
            key={message.id}
            messageId={message.id}
            message={message.text}
            isUser={message.isUser}
            timestamp={message.timestamp}
            onLongPress={handleDeleteMessage}
          />
        ))}
        {loading && <TypingIndicator />}
        {showQuickReplies && (
          <View style={styles.quickRepliesContainer}>
            {QUICK_REPLIES.map((qr) => (
              <TouchableOpacity
                key={qr.id}
                style={styles.quickReplyButton}
                onPress={() => handleQuickReply(qr.label)}
                activeOpacity={0.8}
              >
                <Text style={styles.quickReplyText}>{qr.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {currentExercise && (
          <TaskCard
            exercise={currentExercise}
            onStartExercise={handleStartExercise}
          />
        )}
      </ScrollView>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="How are you feeling?"
          value={input}
          onChangeText={setInput}
          multiline
          placeholderTextColor={COLORS.textSecondary}
          onSubmitEditing={handleSend}
        />
        <TouchableOpacity
          style={[styles.sendButton, !input.trim() && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!input.trim() || loading}
        >
          <Text style={styles.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    paddingVertical: 16,
  },
  loadingContainer: {
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  quickRepliesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  quickReplyButton: {
    backgroundColor: COLORS.backgroundLight,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickReplyText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.backgroundLight,
    maxHeight: 100,
    marginRight: 8,
  },
  sendButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  sendButtonText: {
    color: COLORS.textLight,
    fontSize: 16,
    fontWeight: '600',
  },
});

