import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  Switch,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
  Modal,
  Animated,
} from 'react-native';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import DatePicker from 'react-native-date-picker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@context/ThemeContext';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { AppIcons, AppText, AppView } from '@components/shared';
import { Colors, Fonts, screenHeight } from '@styles';
import gifs from '@gifs/index';
import { moderateScale } from 'react-native-size-matters';
import { useNavigation, useRoute } from '@react-navigation/native';
import TypingDots from '@components/custom/TypingDots';
import ChatBubble from '@components/custom/ChatComponent';
import { useAuthMe, useFoodEntry } from '@customHooks';
import FastImage from 'react-native-fast-image';
import { SendIcon, VoiceWaves } from '@svgs/index';

interface ChatMessage {
  id: string;
  type: 'ai' | 'user';
  text: string;
  showButtons?: boolean;
  showMealSelector?: boolean;
  isButtonResponse?: boolean;
}

type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';

type ConversationPhase =
  | 'initial'
  | 'asking_portion'
  | 'asking_additions'
  | 'asking_details'
  | 'ready_to_analyze'
  | 'meal_selection';

const AIScreenFromImageFoodRecognition = () => {
  const navigation = useNavigation<any>();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const route = useRoute<any>();
  const { image } = route.params || {};
  const scrollViewRef = useRef<ScrollView>(null);
  const inputRef = useRef<TextInput>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const { getStoredUserData } = useAuthMe();

  const { loading, analyzeFoodImageAccurate, addFoodEntry, getOpenAIFoodChatResponse, getInitialFoodGreeting } = useFoodEntry();

  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [advancedHaiMode, setAdvancedHaiMode] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<'yes' | 'no' | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<MealType | null>(null);
  const [selectedTime, setSelectedTime] = useState<Date>(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [foodAnalysisResult, setFoodAnalysisResult] = useState<any>(null);
  const [userName, setUserName] = useState('there');
  const [conversationPhase, setConversationPhase] = useState<ConversationPhase>('initial');
  const [userFoodDetails, setUserFoodDetails] = useState<string[]>([]);
  const [questionCount, setQuestionCount] = useState(0);
  const [conversationHistory, setConversationHistory] = useState<Array<{ role: string; content: string }>>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [showAnalyzingModal, setShowAnalyzingModal] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'initial-loading',
      type: 'ai',
      text: '',
      showButtons: false,
    },
  ]);

  useEffect(() => {
    const initializeChat = async () => {
      // Load user data first
      const userData = await getStoredUserData();
      let currentUserName = 'there';
      if (userData?.data?.user?.name) {
        currentUserName = userData.data.user.name;
        setUserName(currentUserName);
      }

      // Get dynamic initial greeting from AI
      try {
        const greeting = await getInitialFoodGreeting(currentUserName);
        setMessages([
          {
            id: '1',
            type: 'ai',
            text: greeting,
            showButtons: true,
          },
        ]);
      } catch (err) {
        // Fallback to static greeting
        setMessages([
          {
            id: '1',
            type: 'ai',
            text: `Hey ${currentUserName}! Did you eat it all?`,
            showButtons: true,
          },
        ]);
      }
    };

    initializeChat();
  }, []);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setIsKeyboardVisible(true)
    );
    const keyboardDidHideListener = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setIsKeyboardVisible(false)
    );

    return () => {
      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  // Voice recognition functions
  const startPulseAnimation = useCallback(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.3,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  const stopPulseAnimation = useCallback(() => {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  }, [pulseAnim]);

  const onSpeechResults = useCallback((event: SpeechResultsEvent) => {
    if (event.value && event.value.length > 0) {
      const transcript = event.value[0];
      setInputText(transcript);
    }
  }, []);

  const onSpeechError = useCallback((_error: SpeechErrorEvent) => {
    setIsListening(false);
    stopPulseAnimation();
  }, [stopPulseAnimation]);

  const onSpeechEnd = useCallback(() => {
    setIsListening(false);
    stopPulseAnimation();
  }, [stopPulseAnimation]);

  useEffect(() => {
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechError = onSpeechError;
    Voice.onSpeechEnd = onSpeechEnd;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, [onSpeechResults, onSpeechError, onSpeechEnd]);

  const startListening = async () => {
    try {
      setIsListening(true);
      startPulseAnimation();
      await Voice.start('en-US');
    } catch (error) {
      console.log('Error starting voice:', error);
      setIsListening(false);
      stopPulseAnimation();
    }
  };

  const stopListening = async () => {
    try {
      await Voice.stop();
      setIsListening(false);
      stopPulseAnimation();
    } catch (error) {
      console.log('Error stopping voice:', error);
    }
  };

  const toggleVoiceRecognition = () => {
    if (loading || isChatLoading) return;
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleBackPress = () => navigation.goBack();

  const addAiMessage = useCallback((text: string, options?: Partial<ChatMessage>) => {
    const aiMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      type: 'ai',
      text: text,
      ...options,
    };
    setMessages(prev => [...prev, aiMessage]);
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, []);

  const addUserMessage = useCallback((text: string, options?: Partial<ChatMessage>) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      text: text,
      ...options,
    };
    setMessages(prev => [...prev, userMessage]);
  }, []);

  const proceedToAnalysis = useCallback(async () => {
    setShowAnalyzingModal(true);
    const result = await analyzeFoodImageAccurate(image, userFoodDetails.join('. '));
    setShowAnalyzingModal(false);

    if (result) {
      setFoodAnalysisResult(result);
      setConversationPhase('meal_selection');
      addAiMessage('Please select for what meal and confirm the time, please.', {
        showMealSelector: true,
      });
    } else {
      addAiMessage('Sorry, I could not analyze the food. Please try again.');
      setSelectedAnswer(null);
      setConversationPhase('initial');
    }
  }, [image, userFoodDetails, analyzeFoodImageAccurate, addAiMessage]);

  const handleSend = async () => {
    Keyboard.dismiss();
    setTimeout(() => {
      setInputText('');
    }, 100);
    if (!inputText.trim() || isChatLoading) return;

    // Stop voice if listening
    if (isListening) {
      await stopListening();
    }

    const userText = inputText.trim();
    addUserMessage(userText);
    setInputText('');
    setUserFoodDetails(prev => [...prev, userText]);

    // Update conversation history
    const updatedHistory = [
      ...conversationHistory,
      { role: 'user', content: userText }
    ];
    setConversationHistory(updatedHistory);

    // Handle conversation flow based on current phase
    if (conversationPhase === 'initial') {
      // User typed something instead of pressing buttons
      if (userText.toLowerCase() === 'no') {
        navigation.goBack();
        return;
      }

      setSelectedAnswer('yes');
      setConversationPhase('asking_portion');
      const newQuestionCount = 0;
      setQuestionCount(newQuestionCount);

      // Show loading indicator
      setIsChatLoading(true);
      setMessages(prev => [
        ...prev,
        { id: 'chat-loading', type: 'ai', text: '' },
      ]);

      try {
        const response = await getOpenAIFoodChatResponse(userText, updatedHistory, newQuestionCount, '');
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));

        setConversationHistory(prev => [
          ...prev,
          { role: 'assistant', content: response.message }
        ]);

        addAiMessage(response.message);
      } catch (err) {
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
        addAiMessage('Thanks! About how much of this did you eat?');
      } finally {
        setIsChatLoading(false);
      }
    } else if (conversationPhase === 'asking_portion') {
      setConversationPhase('asking_additions');
      const newQuestionCount = 1;
      setQuestionCount(newQuestionCount);

      setIsChatLoading(true);
      setMessages(prev => [
        ...prev,
        { id: 'chat-loading', type: 'ai', text: '' },
      ]);

      try {
        const response = await getOpenAIFoodChatResponse(userText, updatedHistory, newQuestionCount, '');
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));

        setConversationHistory(prev => [
          ...prev,
          { role: 'assistant', content: response.message }
        ]);

        addAiMessage(response.message);
      } catch (err) {
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
        addAiMessage('Did you add any sauces, toppings, or seasonings?');
      } finally {
        setIsChatLoading(false);
      }
    } else if (conversationPhase === 'asking_additions') {
      setConversationPhase('asking_details');
      const newQuestionCount = 2;
      setQuestionCount(newQuestionCount);

      setIsChatLoading(true);
      setMessages(prev => [
        ...prev,
        { id: 'chat-loading', type: 'ai', text: '' },
      ]);

      try {
        const response = await getOpenAIFoodChatResponse(userText, updatedHistory, newQuestionCount, '');
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));

        setConversationHistory(prev => [
          ...prev,
          { role: 'assistant', content: response.message }
        ]);

        addAiMessage(response.message);
      } catch (err) {
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
        addAiMessage('Any final details about how it was prepared?');
      } finally {
        setIsChatLoading(false);
      }
    } else if (conversationPhase === 'asking_details') {
      setConversationPhase('ready_to_analyze');

      setIsChatLoading(true);
      setMessages(prev => [
        ...prev,
        { id: 'chat-loading', type: 'ai', text: '' },
      ]);

      try {
        const response = await getOpenAIFoodChatResponse(userText, updatedHistory, 3, '');
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));

        addAiMessage(response.message);
        setTimeout(() => {
          proceedToAnalysis();
        }, 1000);
      } catch (err) {
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
        addAiMessage('Great details! Analyzing your food now...');
        setTimeout(() => {
          proceedToAnalysis();
        }, 1000);
      } finally {
        setIsChatLoading(false);
      }
    }

    scrollViewRef.current?.scrollToEnd({ animated: true });
  };

  const handleYes = async () => {
    Keyboard.dismiss();
    setSelectedAnswer('yes');
    addUserMessage('Yes', { isButtonResponse: true });

    // Start the conversation flow with follow-up questions
    setConversationPhase('asking_portion');
    const newQuestionCount = 0;
    setQuestionCount(newQuestionCount);

    // Initialize conversation history
    const initialHistory = [{ role: 'user', content: 'Yes, I ate all of it' }];
    setConversationHistory(initialHistory);

    // Show loading indicator
    setIsChatLoading(true);
    setMessages(prev => [
      ...prev,
      { id: 'chat-loading', type: 'ai', text: '' },
    ]);

    try {
      const response = await getOpenAIFoodChatResponse('Yes, I ate it', initialHistory, newQuestionCount, '');
      setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));

      setConversationHistory(prev => [
        ...prev,
        { role: 'assistant', content: response.message }
      ]);

      addAiMessage(response.message);
    } catch (err) {
      setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
      addAiMessage('Thanks! About how much of this did you eat? (e.g., all of it, half, a few bites)');
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleMealSelect = (meal: MealType) => {
    Keyboard.dismiss();
    setSelectedMeal(meal);
  };

  const handleTimePress = () => {
    Keyboard.dismiss();
    setShowTimePicker(true);
  };

  const handleConfirmTime = (date: Date) => {
    setSelectedTime(date);
    setShowTimePicker(false);
    if (selectedMeal) {
      setShowConfirmModal(true);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  };

  const handleNo = () => {
    Keyboard.dismiss();
    navigation.goBack();
  };

  const handleConfirmAddFoodEntry = async () => {
    setShowConfirmModal(false);

    if (!foodAnalysisResult || !selectedMeal) return;

    const formattedFoodTime = selectedTime
      .toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
      .replace(/[^0-9:]/g, '');

    const aiDetails = {
      data: {
        nutritional_info: foodAnalysisResult?.nutritional_info || {},
        grocery_items: foodAnalysisResult?.grocery_items || [],
        ingredients_detected: foodAnalysisResult?.ingredients_detected || [],
      },
    };

    const foodData = {
      food_name: foodAnalysisResult.dish_name || '',
      food_type: selectedMeal.toLowerCase(),
      food_time: formattedFoodTime,
      total_weight_grams: foodAnalysisResult.total_weight_grams?.toString() || '0',
      water_content_ml: foodAnalysisResult.water_content_ml?.toString() || '0',
      food_entry_source: 'imageUploadAccurate',
      ai_details: JSON.stringify(aiDetails),
      food_image: image,
    };

    const result = await addFoodEntry(foodData);

    if (result?.status === true) {
      navigation.navigate('AddedManualFoodWithNutritionData', {
        food_image: result.data.entries[0].food_image,
        food_type: selectedMeal,
        food_time: formattedFoodTime,
        data: foodAnalysisResult,
        selectedFood: foodAnalysisResult,
        time: selectedTime.toISOString(),
      });
    } else {
      addAiMessage('Sorry, failed to add the food entry. Please try again.');
    }
  };

  const renderMealSelector = () => (
    <View style={styles.mealSelectorContainer}>
      <View style={styles.mealButtonsRow}>
        <TouchableOpacity
          style={[
            styles.mealButton,
            selectedMeal === 'Breakfast' && styles.mealButtonSelected,
          ]}
          onPress={() => handleMealSelect('Breakfast')}>
          <AppText
            style={[
              styles.mealButtonText,
              { color: theme.text }
            ]}>
            Breakfast
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.mealButton,
            selectedMeal === 'Lunch' && styles.mealButtonSelected,
          ]}
          onPress={() => handleMealSelect('Lunch')}>
          <AppText
            style={[
              styles.mealButtonText,
              { color: theme.text }]}>
            Lunch
          </AppText>
        </TouchableOpacity>
      </View>

      <View style={styles.mealButtonsRow}>
        <TouchableOpacity
          style={[
            styles.mealButton,
            selectedMeal === 'Dinner' && styles.mealButtonSelected,
          ]}
          onPress={() => handleMealSelect('Dinner')}>
          <AppText
            style={[
              styles.mealButtonText,
              { color: theme.text }
            ]}>
            Dinner
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.mealButton,
            selectedMeal === 'Snack' && styles.mealButtonSelected,
          ]}
          onPress={() => handleMealSelect('Snack')}>
          <AppText
            style={[
              styles.mealButtonText,
              { color: theme.text }
            ]}>
            Snack
          </AppText>
        </TouchableOpacity>
      </View>
      <TouchableOpacity style={styles.timeSelector} onPress={handleTimePress}>
        <View style={styles.clockIcon}>
          <AppIcons name="watch-later" color={Colors.red1} size={moderateScale(19)} type="MaterialIcons" />
        </View>
        <AppText style={styles.timeText}>{formatTime(selectedTime)}</AppText>
        <AppIcons name="keyboard-arrow-up" color={Colors.red1} size={moderateScale(22)} type="MaterialIcons" />
      </TouchableOpacity>
    </View>
  );

  const renderMessage = (message: ChatMessage, index: number) => {
    const isFirstMessage = index === 0;
    const isLoading = message.id === 'chat-loading' || message.id === 'initial-loading';

    return (
      <View key={message.id}>
        {isLoading ? (
          <View style={styles.aiLoadingBubble}>
            <TypingDots />
          </View>
        ) : (
          <ChatBubble text={message.text} type={message.type} />
        )}

        {message.showMealSelector && renderMealSelector()}

        {isFirstMessage && message.showButtons && !selectedAnswer && (
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[
                styles.answerButton,
                selectedAnswer === 'yes' && styles.selectedButton,
              ]}
              onPress={handleYes}>
              <AppText
                style={[
                  styles.answerButtonText,
                  selectedAnswer === 'yes' && styles.selectedButtonText,
                ]}>
                Yes
              </AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.answerButton,
                selectedAnswer === 'no' && styles.selectedButton,
              ]}
              onPress={handleNo}>
              <AppText
                style={[
                  styles.answerButtonText,
                  selectedAnswer === 'no' && styles.selectedButtonText,
                ]}>
                No
              </AppText>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <AppView style={[styles.container, {
      paddingTop: insets.top,
      paddingBottom: Platform.OS === 'ios' ? screenHeight * 0.08 : screenHeight * 0.11
    }]}>
      <CommonHeaderNewsContents
        type={'calories'}
        onBackPress={handleBackPress}
        menuIconPressScreen="NutritionDashboard"
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}>
        <View style={styles.contentContainer}>

          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled">

            <AppText style={[styles.title, { color: theme.text }]}>
              Food Entry via Image
            </AppText>

            <View style={styles.imageContainer}>
              <View style={styles.imageWrapper}>
                {image ? (
                  <Image
                    source={{ uri: image }}
                    style={styles.foodImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.foodImage, styles.placeholderImage]} />
                )}
              </View>
            </View>

            <View style={styles.chatContainer}>
              {messages.map((message, index) => renderMessage(message, index))}
            </View>
          </ScrollView>

          <View style={[styles.bottomSection, { paddingBottom: isKeyboardVisible ? moderateScale(4) : insets.bottom + moderateScale(10) }]}>
            <View style={styles.inputContainer}>
              <View style={styles.inputWrapper}>
                <TouchableOpacity
                  onPress={toggleVoiceRecognition}
                  disabled={loading || isChatLoading}
                  style={styles.voiceButton}>
                  <Animated.View
                    style={[
                      styles.haiIconContainer,
                      isListening && {
                        transform: [{ scale: pulseAnim }],
                        backgroundColor: Colors.red1,
                        borderRadius: moderateScale(25),
                      },
                    ]}>
                    <VoiceWaves
                      width={46}
                      height={46}
                      style={[
                        (loading || isChatLoading) && styles.voiceIconDisabled,
                      ]}
                    />
                  </Animated.View>
                </TouchableOpacity>
                <TextInput
                  ref={inputRef}
                  style={[styles.textInput, { color: (loading || isChatLoading) ? Colors.gray5 : Colors.white }]}
                  placeholder={isListening ? 'Listening...' : (loading || isChatLoading) ? 'Processing...' : 'Type your response or add details...'}
                  placeholderTextColor={Colors.gray14}
                  value={inputText}
                  onChangeText={setInputText}
                  multiline={true}
                  textAlignVertical="center"
                  editable={!loading && !isChatLoading && !isListening && conversationPhase !== 'ready_to_analyze' && conversationPhase !== 'meal_selection'}
                />
                <TouchableOpacity
                  style={[styles.sendButton, (loading || isChatLoading) && styles.sendButtonDisabled]}
                  onPress={handleSend}
                  disabled={loading || isChatLoading || !inputText.trim()}>
                  <SendIcon width={20} height={20} fill={Colors.red1} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.advancedModeContainer}>
              <AppText style={[styles.advancedHintText, { color: theme.text }]}>
                Advanced HAi Mode for improved accuracy.
              </AppText>
              <View style={styles.toggleRow}>
                <View style={styles.toggleLabelContainer}>
                  <AppText style={[styles.toggleLabel, { color: theme.text }]}>Advanced</AppText>
                  <AppText style={[styles.toggleLabel, { color: theme.text }]}>HAi Mode</AppText>
                </View>
                <Switch
                  value={advancedHaiMode}
                  onValueChange={setAdvancedHaiMode}
                  trackColor={{ false: Colors.gray14, true: Colors.red1 }}
                  thumbColor={Colors.white}
                  style={styles.switch}
                />
              </View>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={showTimePicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowTimePicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.timePickerModal, { backgroundColor: theme.appBackground2 }]}>
            <AppText style={[styles.timePickerTitle, { color: theme.text }]}>
              Select Time
            </AppText>

            <AppText style={[styles.timeValue, { color: theme.text }]}>
              {formatTime(selectedTime).toUpperCase()}
            </AppText>

            <View style={[styles.timePickerContainer, { backgroundColor: theme.appBackground4 }]}>
              <DatePicker
                mode="time"
                date={selectedTime}
                onDateChange={setSelectedTime}
                style={styles.datePicker}
              />
            </View>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { backgroundColor: theme.appBackground4 }]}
                onPress={() => setShowTimePicker(false)}>
                <AppText style={[styles.modalButtonText, { color: theme.text }]}>
                  Cancel
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={() => handleConfirmTime(selectedTime)}>
                <AppText style={[styles.modalButtonText, { color: Colors.white }]}>
                  Confirm
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showConfirmModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirmModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModalContent, { backgroundColor: theme.appBackground2 }]}>
            <AppText style={[styles.confirmModalTitle, { color: theme.text }]}>
              Confirm Food Entry
            </AppText>
            <AppText style={[styles.confirmModalMessage, { color: theme.text }]}>
              Are you sure you want to save this food item?
            </AppText>
            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { backgroundColor: theme.appBackground4 }]}
                onPress={() => setShowConfirmModal(false)}>
                <AppText style={[styles.modalButtonText, { color: theme.text }]}>
                  Cancel
                </AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleConfirmAddFoodEntry}>
                <AppText style={[styles.modalButtonText, { color: Colors.white }]}>
                  Confirm
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showAnalyzingModal}
        transparent
        animationType="fade"
        onRequestClose={() => { }}>
        <View style={styles.modalOverlay}>
          <View style={[styles.analyzingModalContent, { backgroundColor: theme.appBackground2 }]}>
            <FastImage
              source={gifs.Loading}
              style={styles.loadingGif}
              resizeMode={FastImage.resizeMode.contain}
            />
            <View style={styles.analyzingTextBox}>
              <AppText style={[styles.analyzingText, { color: theme.text }]}>
                Analyzing.. Preparing to log.{'\n'}This may take a minute
              </AppText>
            </View>
          </View>
        </View>
      </Modal>
    </AppView>
  );
};

export default AIScreenFromImageFoodRecognition;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: moderateScale(20),
  },
  title: {
    fontFamily: Fonts.DrukWideBold,
    fontSize: moderateScale(16),
    textAlign: 'center',
    marginTop: moderateScale(10),
    marginBottom: moderateScale(15),
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: moderateScale(25),
  },
  imageWrapper: {
    borderWidth: 1,
    borderColor: Colors.gray14,
    borderRadius: moderateScale(12),
    padding: moderateScale(1),
  },
  foodImage: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(11),
  },
  placeholderImage: {
    backgroundColor: Colors.gray14,
  },
  chatContainer: {
    flex: 1,
    paddingHorizontal: moderateScale(4),
  },
  aiLoadingBubble: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.gray20,
    borderRadius: moderateScale(16),
    borderTopLeftRadius: 0,
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(12),
    marginLeft: moderateScale(12),
    maxWidth: '80%',
  },
  messageBubble: {
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(10),
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(10),
    maxWidth: '80%',
  },
  aiMessage: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.gray20,
    borderRadius: moderateScale(16),
    borderTopLeftRadius: 0,
  },
  userMessage: {
    alignSelf: 'flex-end',
    borderColor: Colors.blue9361FF,
    borderWidth: 1,
    borderRadius: moderateScale(16),
    borderTopRightRadius: 0,
    backgroundColor: 'transparent',
  },
  buttonResponseMessage: {
    alignSelf: 'flex-end',
    borderWidth: 1,
    borderColor: Colors.blue9361FF,
    borderRadius: moderateScale(16),
    borderTopRightRadius: 0,
    backgroundColor: 'transparent',
  },
  messageText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(12),
  },
  buttonRow: {
    flexDirection: 'row',
    gap: moderateScale(10),
    marginBottom: moderateScale(15),
  },
  answerButton: {
    paddingVertical: moderateScale(8),
    paddingHorizontal: moderateScale(26),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: Colors.gray14,
    fontFamily: Fonts.OutfitMedium
  },
  selectedButton: {
    backgroundColor: Colors.red1,
    borderColor: Colors.red1,
    fontFamily: Fonts.OutfitMedium
  },
  answerButtonText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(12),
    color: Colors.white,
  },
  selectedButtonText: {
    color: Colors.white,
    fontFamily: Fonts.OutfitMedium,
  },
  bottomSection: {
    paddingHorizontal: moderateScale(20),
    paddingTop: moderateScale(10),
  },
  inputContainer: {
    marginBottom: moderateScale(8),
    overflow: 'visible',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.darkBg3,
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(14),
    paddingVertical: Platform.OS === 'ios' ? moderateScale(10) : moderateScale(8),
    minHeight: moderateScale(50),
    overflow: 'visible',
  },
  voiceButton: {
    marginRight: moderateScale(8),
    alignSelf: 'center',
  },
  haiIconContainer: {
    overflow: 'visible',
    alignItems: 'center',
    justifyContent: 'center',
    width: moderateScale(30),
    height: moderateScale(30),
  },
  voiceIconDisabled: {
    opacity: 0.5,
  },
  textInput: {
    flex: 1,
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(13),
    color: Colors.white,
    paddingVertical: moderateScale(8),
    maxHeight: moderateScale(100),
  },
  sendButton: {
    padding: moderateScale(4),
    alignSelf: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  advancedModeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  advancedHintText: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(9),
    flex: 1,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleLabelContainer: {
    alignItems: 'flex-end',
    marginRight: moderateScale(4),
  },
  toggleLabel: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(8),
  },
  switch: {
    transform: [{ scaleX: 0.9 }, { scaleY: 0.9 }],
  },
  mealSelectorMessageText: {
    color: Colors.blue9361FF,
  },
  mealSelectorContainer: {
    marginBottom: moderateScale(15),
  },
  mealButtonsRow: {
    flexDirection: 'row',
    gap: moderateScale(15),
    marginBottom: moderateScale(10),
  },
  mealButton: {
    width: moderateScale(120),
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(10),
    borderWidth: 1,
    borderColor: Colors.gray14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealButtonSelected: {
    borderColor: Colors.red1,
  },
  mealButtonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(13),
  },
  timeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: moderateScale(1),
    borderColor: Colors.gray14,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(5),
    paddingRight: moderateScale(10),
    marginTop: moderateScale(5),
    width: moderateScale(255),
  },
  clockIcon: {
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: moderateScale(5),
  },
  timeText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(13),
    color: Colors.white,
    flex: 1,
  },
  timeArrow: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    color: Colors.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timePickerModal: {
    width: '85%',
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    alignItems: 'center',
  },
  timePickerTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(15),
    marginBottom: moderateScale(10),
  },
  timeValue: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(18),
    marginBottom: moderateScale(15),
  },
  timePickerContainer: {
    borderRadius: moderateScale(12),
    overflow: 'hidden',
    marginBottom: moderateScale(20),
  },
  datePicker: {
    width: moderateScale(230),
    height: moderateScale(160),
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: moderateScale(12),
  },
  modalButton: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(30),
    borderRadius: moderateScale(10),
  },
  cancelButton: {
    backgroundColor: Colors.gray,
  },
  confirmButton: {
    backgroundColor: Colors.red1,
  },
  modalButtonText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
  },
  confirmFoodButton: {
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: moderateScale(15),
    width: moderateScale(255),
  },
  confirmFoodButtonDisabled: {
    backgroundColor: Colors.gray14,
    opacity: 0.6,
  },
  confirmFoodButtonText: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(14),
    color: Colors.white,
  },
  confirmModalContent: {
    width: '85%',
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    alignItems: 'center',
  },
  confirmModalTitle: {
    fontFamily: Fonts.OutfitSemiBold,
    fontSize: moderateScale(16),
    marginBottom: moderateScale(10),
  },
  confirmModalMessage: {
    fontFamily: Fonts.OutfitRegular,
    fontSize: moderateScale(14),
    textAlign: 'center',
    marginBottom: moderateScale(20),
  },
  analyzingModalContent: {
    width: '80%',
    borderRadius: moderateScale(16),
    padding: moderateScale(24),
    alignItems: 'center',
  },
  analyzingTextBox: {
    width: '100%',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    alignItems: 'center',
  },
  analyzingText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(14),
    textAlign: 'center',
    lineHeight: moderateScale(22),
  },
  loadingGif: {
    width: moderateScale(60),
    height: moderateScale(60),
    justifyContent: 'center',
  },
});
