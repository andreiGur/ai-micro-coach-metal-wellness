import axios from 'axios';

const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';

export async function getCoachResponse(userInput, userProfile, chatHistory = []) {
  if (!OPENAI_API_KEY) {
    // Enhanced fallback responses with deep understanding and emotional intelligence
    const userInputLower = userInput.toLowerCase().trim();
    const userInputWords = userInputLower.split(/\s+/);
    const inputLength = userInputWords.length;
    
    // Get conversation context
    const lastCoachMsg = chatHistory.filter(m => !m.isUser).slice(-1)[0];
    const lastCoachText = lastCoachMsg?.text?.toLowerCase() || '';
    const lastUserMsg = chatHistory.filter(m => m.isUser).slice(-1)[0];
    const lastUserText = lastUserMsg?.text?.toLowerCase() || '';
    const recentMessages = chatHistory.slice(-4);

    const pickFirstDifferent = (candidates = [], lastText = '') => {
      const normalizedLast = (lastText || '').toLowerCase().trim();
      const cleaned = candidates.map((t) => (t || '').trim()).filter(Boolean);
      const different = cleaned.filter((t) => t.toLowerCase().trim() !== normalizedLast);
      if (different.length > 0) return different[0];
      return cleaned[0] || '';
    };

    const EXERCISES = [
      "Box breathing (2 minutes): Inhale for 4, hold for 4, exhale for 4, hold for 4. Repeat slowly and keep your shoulders relaxed.",
      "5-4-3-2-1 grounding: Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste. Move at a gentle pace.",
      "Mini body-scan (3 minutes): Start at your toes and slowly move up. Notice tension and soften it on the exhale—no need to force anything.",
      "Physiological sigh x5: Inhale through the nose, top it up with a second short inhale, then long slow exhale through the mouth.",
      "Self-compassion pause (1–2 minutes): Hand on chest. Say: 'This is hard. I'm not alone. May I be kind to myself right now.'",
    ];

    const chooseExerciseNotRecent = () => {
      const recentCoachText = chatHistory
        .filter((m) => !m.isUser && typeof m.text === 'string')
        .slice(-6)
        .map((m) => m.text.toLowerCase());

      // Try to avoid repeating an exercise that was just suggested in the last few coach messages
      const candidates = EXERCISES.filter((ex) => !recentCoachText.some((t) => t.includes(ex.slice(0, 18).toLowerCase())));
      return (candidates.length ? candidates : EXERCISES)[Math.floor(Math.random() * (candidates.length ? candidates.length : EXERCISES.length))];
    };
    
    // Detect emotional tone - IMPORTANT: Check negative phrases FIRST (before positive words)
    // Negative phrases with "not" + positive words (e.g., "not good", "not so great")
    const hasNegativePhrases = /(not\s+(so\s+)?(good|great|well|fine|okay|ok|alright)|not\s+feeling\s+(good|great|well)|not\s+doing\s+(good|great|well)|not\s+very\s+(good|great|well)|nothing\s+(good|great|special)|not\s+really\s+(good|great|well)|can't\s+(feel|be)\s+(good|great|well)|don't\s+feel\s+(good|great|well)|doesn't\s+feel\s+(good|great|well)|feeling\s+not\s+(good|great|well)|not\s+that\s+(good|great|well)|not\s+too\s+(good|great|well)|not\s+as\s+(good|great|well)|less\s+than\s+(good|great|well)|far\s+from\s+(good|great|well))/.test(userInputLower);
    
    // Standalone negative words
    const hasNegativeWords = /(bad|terrible|awful|horrible|worst|hate|disappointed|upset|hurt|pain|suffering|struggling|difficult|hard|tough|poor|rough|tough|challenging|problem|issue|concern|worry|anxiety|depression|sadness|loneliness|emptiness|numbness|hopeless|helpless|worthless|guilty|ashamed|embarrassed|afraid|scared|frightened|terrified|panic|anxious|worried|nervous|stressed|overwhelmed|burned\s+out|exhausted|drained|tired|fatigued|angry|mad|furious|rage|frustrated|annoyed|irritated|resentful|jealous|envious)/.test(userInputLower);
    
    // Positive words (only if NOT preceded by negative words)
    const hasPositiveWords = !hasNegativePhrases && /(good|great|wonderful|amazing|happy|joy|excited|grateful|thankful|better|improved|progress|excellent|fantastic|perfect|lovely|beautiful|nice|pleasant|enjoyable|delightful|marvelous|superb|outstanding|brilliant|fabulous|terrific|awesome|incredible|phenomenal)/.test(userInputLower);
    
    const hasNeutralWords = /(okay|ok|fine|alright|so-so|meh|whatever|nothing|same|average|normal|regular|standard|typical)/.test(userInputLower);
    
    // Detect question patterns
    const isQuestion = userInputLower.includes('?') || 
                       /^(what|how|why|when|where|who|can|could|would|should|do|does|did|is|are|will)/.test(userInputLower);
    
    // Detect request patterns
    const isRequest = /(can we|could we|would you|please|help|need|want|wish|hope)/.test(userInputLower);
    
    // Detect continuation patterns
    const isContinuation = /(more|continue|keep|also|and|too|as well|further|additional)/.test(userInputLower);
    
    let response = "";
    let exercise = "Take 5 deep breaths: Inhale for 4 counts, hold for 4, exhale for 4. Focus on your breath and let go of tension.";

    // Priority 0: Explicit practice / exercise intent (must win over generic prompts)
    const wantsExercise =
      /(exercise|practice|breath|breathing|meditat|ground(ing)?|calm me|help me calm|relax|soothe|panic|anxious|stress)/.test(userInputLower) ||
      /^(suggest an exercise|suggest exercise|let'?s practice|lets practice|i want to practice|can we practice)$/i.test(userInputLower);

    if (wantsExercise) {
      exercise = chooseExerciseNotRecent();
      response = pickFirstDifferent(
        [
          "Absolutely — let’s do a quick practice together. Here’s one you can start right now.",
          "Yes. Let’s shift into a short exercise — I’ll keep it simple and guided.",
          `Sure, ${userProfile?.name || 'friend'} — let’s practice for a minute and see what changes.`,
        ],
        lastCoachText
      );

      return { response, exercise };
    }
    
    // Priority 1: Handle requests to continue talking
    if (isRequest && (userInputLower.includes('talk') || userInputLower.includes('chat') || userInputLower.includes('discuss') || userInputLower.includes('more'))) {
      response = `Of course, ${userProfile?.name || 'friend'}! I'm here to listen. What would you like to share? Take your time - there's no rush.`;
      exercise = "Before we continue, take a moment to center yourself. Close your eyes, take three deep breaths, and notice what's present for you right now.";
    }
    // Priority 2: Handle short affirmative responses with context awareness
    else if (userInputLower.match(/^(yes|yeah|yep|yup|sure|ok|okay|alright|absolutely|definitely|of course|i do|i am)$/i)) {
      if (lastCoachText.includes('feel') || lastCoachText.includes('feeling') || lastCoachText.includes('experience')) {
        response = "I'm glad you're acknowledging your feelings. That's an important first step. What would you like to explore further?";
      } else if (lastCoachText.includes('exercise') || lastCoachText.includes('complete') || lastCoachText.includes('practice')) {
        response = "That's wonderful! How did that feel for you? Did you notice any shifts in your body or mind?";
      } else if (lastCoachText.includes('better') || lastCoachText.includes('improve') || lastCoachText.includes('help')) {
        response = "I'm so glad to hear that. What specifically helped? Understanding what works for you is really valuable.";
      } else {
        response = "Thank you for sharing that with me. I'm here to support you. What would you like to focus on?";
      }
      exercise = "Practice mindful breathing: Sit comfortably and focus on your breath. When your mind wanders, gently bring it back to your breathing.";
    }
    // Priority 3: Handle negative responses with empathy
    else if (userInputLower.match(/^(no|nope|nah|not really|not really|not much|i don't|i can't|i won't)$/i)) {
      if (lastCoachText.includes('feel') || lastCoachText.includes('better')) {
        response = "That's completely okay. Healing and change take time, and everyone's journey is different. What's present for you right now?";
      } else if (lastCoachText.includes('exercise') || lastCoachText.includes('try')) {
        response = "That's alright. Not every exercise works for everyone. What would feel more supportive for you right now?";
      } else {
        response = "I understand. Sometimes we need space to process. What's on your mind? I'm here whenever you're ready.";
      }
      exercise = "Try a gentle body scan: Close your eyes and slowly notice how each part of your body feels, without judgment. Just observe.";
    }
    // Priority 4: Handle emotional states with deep understanding
    // Check negative phrases FIRST (like "not good", "not so great") before checking positive words
    else if (hasNegativePhrases || hasNegativeWords || userInputLower.match(/(sad|down|depressed|blue|lonely|empty|numb|hopeless|helpless|worthless|guilty|ashamed|embarrassed|afraid|scared|frightened|terrified|panic|anxious|worried|nervous|stressed|overwhelmed|burned out|exhausted|drained|tired|fatigued|angry|mad|furious|rage|frustrated|annoyed|irritated|resentful|jealous|envious)/)) {
      // Handle "not good" / "not so good" / "not great" type phrases
      if (hasNegativePhrases || userInputLower.match(/(not\s+(so\s+)?(good|great|well|fine|okay)|not\s+feeling|not\s+doing|feeling\s+not|don't\s+feel|doesn't\s+feel|can't\s+feel)/)) {
        response = "I'm sorry to hear you're not feeling so well today. That's really tough, and I want you to know that your feelings are completely valid. What's been going on? I'm here to listen and support you.";
        exercise = "Practice self-compassion: Place your hand on your heart and take a few deep breaths. Remind yourself: 'This is difficult, and it's okay to not be okay. I'm doing the best I can right now.'";
      }
      if (userInputLower.match(/(sad|down|depressed|blue|lonely|empty|numb|hopeless)/)) {
        response = "I'm really sorry you're going through this. Your feelings are completely valid, and it takes courage to share them. You're not alone in this. What's been weighing on you?";
        exercise = "Practice self-compassion: Place your hand on your heart and say to yourself: 'This is a moment of suffering. Suffering is part of life. May I be kind to myself in this moment.'";
      } else if (userInputLower.match(/(anxious|worried|nervous|stressed|overwhelmed|panic|frightened|scared)/)) {
        response = "I hear that you're feeling anxious or stressed. That can be really challenging. Your body might be trying to protect you. Let's work together to help you find some calm and safety.";
        exercise = "Try the 4-7-8 breathing technique: Inhale for 4 counts, hold for 7, exhale for 8. Repeat 4 times. This activates your body's relaxation response and can help calm your nervous system.";
      } else if (userInputLower.match(/(tired|exhausted|drained|fatigued|burned out|worn out)/)) {
        response = "It sounds like you're really depleted. Rest and recovery are essential, not luxuries. Your body and mind are telling you they need care. What would feel most restorative for you right now?";
        exercise = "Practice a restorative body scan: Lie down comfortably and slowly bring your attention to each part of your body from toes to head. Notice any tension and imagine releasing it with each breath. Allow yourself to fully rest.";
      } else if (userInputLower.match(/(angry|mad|furious|rage|frustrated|annoyed|irritated|resentful)/)) {
        response = "Anger and frustration are powerful emotions, and they often signal that something important to us feels threatened or unmet. What's underneath this feeling for you?";
        exercise = "Try progressive muscle relaxation: Tense each muscle group for 5 seconds, then release completely. Start with your feet and work your way up to your head. Notice the contrast between tension and release.";
      } else {
        response = "I can sense you're going through something difficult. Thank you for trusting me with this. What would be most helpful for you right now?";
        exercise = "Practice grounding: Notice 5 things you can see, 4 things you can touch, 3 things you can hear, 2 things you can smell, and 1 thing you can taste. This helps anchor you in the present moment.";
      }
    }
    // Priority 5: Handle positive emotions and celebrate them
    else if (hasPositiveWords || userInputLower.match(/(happy|joy|excited|grateful|thankful|blessed|lucky|content|peaceful|calm|relaxed|energetic|motivated|inspired|proud|accomplished|relieved|better|improved|progress|breakthrough)/)) {
      response = "That's wonderful to hear! I'm genuinely happy for you. Celebrating the good moments is just as important as processing the difficult ones. What's contributing to this positive feeling?";
      exercise = "Practice loving-kindness meditation: Close your eyes and silently wish yourself: 'May I be happy, may I be healthy, may I be at peace.' Then extend these wishes to others in your life.";
    }
    // Priority 6: Handle questions with thoughtful responses
    else if (isQuestion) {
      if (userInputLower.match(/(how.*feel|what.*feel|why.*feel)/)) {
        response = "That's a really thoughtful question. Our feelings are messengers - they tell us about our needs, boundaries, and values. What are you noticing in your body right now as you ask this?";
        exercise = "Practice body awareness: Take a moment to scan your body from head to toe. Notice any sensations, tension, or areas of ease. Your body holds wisdom.";
      } else if (userInputLower.match(/(what.*do|how.*do|what.*should|how.*should|what.*can|how.*can)/)) {
        response = "I appreciate you asking. There's no one right answer, but I'm here to explore options with you. What feels most aligned with what you need right now?";
        exercise = "Practice intuitive check-in: Close your eyes, take three deep breaths, and ask yourself: 'What do I most need right now?' Listen to the first answer that comes, without judgment.";
      } else if (userInputLower.match(/(why|how come|what.*cause|what.*reason)/)) {
        response = "That's a deep question. Understanding the 'why' behind our experiences can be really valuable. What's your sense of what might be contributing to this?";
        exercise = "Practice reflective breathing: As you breathe, reflect on your question. Sometimes insights come when we create space for them rather than forcing answers.";
      } else {
        response = "That's a great question. I'm here to explore this with you. What's your sense of the answer, or what would be most helpful for you to understand?";
        exercise = "Practice mindful inquiry: Sit with your question without needing an immediate answer. Sometimes clarity comes when we allow space for uncertainty.";
      }
    }
    // Priority 7: Handle continuation requests
    else if (isContinuation) {
      response = "I'm listening. Please continue - share whatever comes to mind. There's no judgment here, just space for you to express yourself.";
      exercise = "As you continue sharing, notice your breath. If you feel overwhelmed, take a moment to breathe deeply. Your feelings are welcome here.";
    }
    // Priority 8: Handle greetings with warmth
    else if (userInputLower.match(/^(hi|hello|hey|greetings|good morning|good afternoon|good evening|hey there)$/i)) {
      response = `Hi ${userProfile?.name || 'there'}! 👋 It's good to see you. How are you feeling today? I'm here to support you in whatever way feels helpful.`;
      exercise = "Take a moment to check in with yourself. Close your eyes, take 3 deep breaths, and notice how you're feeling right now - physically, emotionally, and mentally.";
    }
    // Priority 9: Handle very short messages with context awareness
    else if (inputLength <= 2) {
      // Single emotion words
      if (userInputLower.match(/^(sad|happy|angry|tired|stressed|anxious|calm|good|bad|ok|okay|fine)$/)) {
        response = `I hear you're feeling ${userInputLower}. Can you tell me more about what that's like for you? What's contributing to this feeling?`;
        exercise = "Practice emotional awareness: Notice where you feel this emotion in your body. Is it tightness, heaviness, warmth, or something else? Just observe without judgment.";
      } else if (lastCoachText.includes('feel') || lastCoachText.includes('feeling') || lastCoachText.includes('experience')) {
        response = "I'm listening. Can you tell me a bit more about what you're experiencing? What does it feel like in your body?";
        exercise = "Take a moment to breathe deeply. Inhale slowly, hold for a moment, then exhale completely. Repeat 3 times and notice what comes up.";
      } else {
        response = "I'm here for you. What would you like to talk about or work on today? There's no right or wrong way to start.";
        exercise = "Practice present-moment awareness: Take three deep breaths and notice what's present for you right now - thoughts, feelings, sensations. Just observe.";
      }
    }
    // Priority 10: Handle neutral/ambiguous responses
    else if (hasNeutralWords && inputLength <= 5) {
      response = "I hear you. Sometimes things are just 'okay' or 'fine,' and that's valid too. Is there anything specific you'd like to explore, or are you just checking in?";
      exercise = "Practice gentle awareness: Take a moment to notice your current state without needing to change anything. Sometimes just being present is enough.";
    }
    // Priority 11: Context-aware default responses
    else {
      // Analyze conversation context
      const hasEmotionalContext = recentMessages.some(m => 
        m.text && /(feel|emotion|mood|experience|going through|struggling|dealing with)/.test(m.text.toLowerCase())
      );
      
      if (hasEmotionalContext) {
        response = "Thank you for continuing to share. I'm here with you in this. What else is coming up for you?";
        exercise = "Practice compassionate presence: As you share, notice your breath. If emotions feel intense, remember that feelings are temporary visitors - they come and go.";
      } else if (lastCoachText.includes('?')) {
        response = "Thank you for sharing that with me. How does that land for you? What comes up when you think about it?";
        exercise = "Practice reflective breathing: As you breathe, reflect on what you just shared. Notice any sensations, thoughts, or feelings that arise.";
      } else if (lastCoachText.includes('exercise') || lastCoachText.includes('practice') || lastCoachText.includes('complete')) {
        response = "That's great! How are you feeling after that? Did you notice any shifts in your body, mind, or energy?";
        exercise = "Practice integration: Take a moment to notice how your body feels now compared to before the exercise. What changed, if anything?";
      } else {
        response = "I understand. Thank you for sharing that with me. I'm here to listen and support you. What would be most helpful for you right now?";
        exercise = "Practice mindful breathing: Focus on your breath for a few moments. Notice the sensation of air entering and leaving your body. This can help create space for whatever you're experiencing.";
      }
    }

    // Guard: avoid repeating the same coach line back-to-back (feels robotic)
    if (response && lastCoachText && response.toLowerCase().trim() === lastCoachText.toLowerCase().trim()) {
      response = pickFirstDifferent(
        [
          "I’m with you. If you’re up for it, what’s the main thing you want help with right now?",
          "Thanks for sharing. What feels most urgent or heavy in this moment?",
          "I hear you. Want to talk it through, or would a quick exercise help more right now?",
        ],
        lastCoachText
      );
    }
    
    return {
      response: response,
      exercise: exercise,
    };
  }

  // Build conversation history for context
  const messages = [
    {
      role: 'system',
      content: `You are a friendly and empathetic AI micro-coach focused on mental wellness and mindfulness.

User Profile:
- Name: ${userProfile?.name || 'Friend'}
- Morning feeling: ${userProfile?.morningFeeling || 'Not specified'}
- Goals: ${userProfile?.goals?.join(', ') || 'General wellness'}
- Available time: ${userProfile?.availableMinutes || 5} minutes per day

IMPORTANT: 
- Respond specifically to what the user is saying in their current message
- Reference previous conversation if relevant
- Be empathetic and personalized
- Keep responses natural and conversational (2-3 sentences)
- After your response, suggest a relevant mindfulness exercise (under 100 words)
- Format: Your response text, then a new line with "Exercise: [exercise description]"

Use a warm, friendly, and supportive tone. Make each response unique and tailored to the user's specific message.`,
    },
  ];

  // Add conversation history (last 10 messages for context)
  const recentHistory = chatHistory.slice(-10);
  recentHistory.forEach((msg) => {
    messages.push({
      role: msg.isUser ? 'user' : 'assistant',
      content: msg.text,
    });
  });

  // Add current user message
  messages.push({
    role: 'user',
    content: userInput,
  });

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: messages,
        max_tokens: 300,
        temperature: 0.8, // Increased for more variety
      },
      {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const content = response.data.choices[0].message.content;
    
    // Try to split response and exercise - look for various patterns
    const exercisePatterns = [
      /Exercise:\s*(.+)/i,
      /Exercise :\s*(.+)/i,
      /Here's a quick exercise:\s*(.+)/i,
      /Try this exercise:\s*(.+)/i,
      /Suggested exercise:\s*(.+)/i,
      /\n\n(.+)/, // If there's a double newline, second part might be exercise
    ];

    let exercise = null;
    let responseText = content;

    // Try to find exercise using patterns
    for (const pattern of exercisePatterns) {
      const match = content.match(pattern);
      if (match && match[1]) {
        exercise = match[1].trim();
        // Remove exercise from response
        responseText = content.replace(pattern, '').trim();
        break;
      }
    }

    // If no exercise found, try splitting by double newline
    if (!exercise) {
      const parts = content.split(/\n\n+/);
      if (parts.length >= 2) {
        responseText = parts[0].trim();
        exercise = parts.slice(1).join(' ').trim();
      }
    }

    // If still no exercise, use default
    if (!exercise || exercise.length < 20) {
      exercise = "Take 5 deep breaths: Inhale for 4 counts, hold for 4, exhale for 4. Focus on your breath and let go of tension.";
    }

    return {
      response: responseText || content,
      exercise: exercise,
    };
  } catch (error) {
    console.error('Error calling AI service:', error);
    return {
      response: "I'm here to help you feel better. Let's take a moment together.",
      exercise: "Close your eyes and take 5 deep breaths. Focus on the sensation of breathing in and out.",
    };
  }
}

