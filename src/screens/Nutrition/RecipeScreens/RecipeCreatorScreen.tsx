import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  FlatList,
  AppState,
  ActivityIndicator,
  Animated,
  Modal,
  Image,
} from 'react-native';
import gifs from '@gifs/index';
import { useTheme } from '@context/ThemeContext';
import { AppView, AppText } from '@components/shared';
import CommonHeaderNewsContents from '@components/custom/CommonHeaderNewsContents';
import { Colors, Fonts, screenHeight } from '@styles';
import { moderateScale, verticalScale } from 'react-native-size-matters';
import TypingDots from '@components/custom/TypingDots';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CommonActions } from '@react-navigation/native';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';
import { useGenerateRecipe } from '@customHooks';
import FastImage from 'react-native-fast-image';
import { Sparkle } from '@svgs/index';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  options?: string[];
  showViewRecipe?: boolean;
}

const MEAL_OPTIONS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export default function RecipeCreatorScreen({ navigation }: any) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const flatListRef = useRef<FlatList>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [currentDate, setCurrentDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [questionCount, setQuestionCount] = useState(0);
  const [conversationHistory, setConversationHistory] = useState<Array<{ role: string; content: string }>>([]);
  const [finalRecipeName, setFinalRecipeName] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [showRecipeModal, setShowRecipeModal] = useState(false);
  const {
    generateRecipe,
    getRecipeHistory,
    getOpenAIChatResponse,
    generateRecipeNameFromConversation,
    getRecipeSummary
  } = useGenerateRecipe();

  const [isListening, setIsListening] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const isSendingRef = useRef(false);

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
    if (isSendingRef.current) return;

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
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom();
    }
  }, [messages]);

  useEffect(() => {
    loadTodayHistory();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => {
      subscription?.remove();
    };
  }, [currentDate]);

  const handleAppStateChange = (nextAppState: string) => {
    if (nextAppState === 'active') {
      const today = new Date().toISOString().split('T')[0];

      if (today !== currentDate) {
        setCurrentDate(today);
        resetConversation();
        loadTodayHistory();
      }
    }
  };

  const resetConversation = () => {
    setMessages([]);
    setQuestionCount(0);
    setConversationHistory([]);
  };

  const loadTodayHistory = async () => {
    try {
      setInitialLoading(true);
      const today = new Date().toISOString().split('T')[0];
      setCurrentDate(today);

      const response = await getRecipeHistory(today, 100, 0);

      if (response?.data?.recipes && response.data.recipes.length > 0) {
        const historyMessages: Message[] = [];

        response.data.recipes.forEach((recipe: any) => {
          historyMessages.push({
            id: `user-${recipe.id}`,
            text: recipe.dish_name,
            sender: 'user',
          });

          historyMessages.push({
            id: `bot-${recipe.id}`,
            text: recipe.description || 'Recipe generated successfully',
            sender: 'bot',
          });
        });

        setMessages(historyMessages);
      }
    } catch (error) {
      console.log('Error loading today history:', error);
    } finally {
      setInitialLoading(false);
    }
  };

  const handleSend = async (text?: string) => {
    isSendingRef.current = true;

    const messageText = text || inputText.trim();

    if (isListening) {
      setIsListening(false);
      stopPulseAnimation();
      try {
        await Voice.stop();
      } catch (err) {
        console.log('Error stopping voice:', err);
      }
    }

    setInputText('');

    setTimeout(() => {
      isSendingRef.current = false;
    }, 100);

    if (!messageText) {
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      text: messageText,
      sender: 'user',
    };

    setMessages(prev => [...prev, userMessage]);

    const updatedHistory = [
      ...conversationHistory,
      { role: 'user', content: messageText }
    ];
    setConversationHistory(updatedHistory);

    const newQuestionCount = questionCount + 1;
    setQuestionCount(newQuestionCount);

    if (questionCount < 3) {
      setIsChatLoading(true);
      setMessages(prev => [
        ...prev,
        {
          id: 'chat-loading',
          text: '',
          sender: 'bot',
        },
      ]);

      try {
        const response = await getOpenAIChatResponse(messageText, updatedHistory, questionCount);
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));

        const botResponse = response.message;
        const hasOptions = response.show_options;

        if (response.recipe_name) {
          setFinalRecipeName(response.recipe_name);
        }

        setConversationHistory(prev => [
          ...prev,
          { role: 'assistant', content: botResponse }
        ]);

        const botMessage: Message = {
          id: Date.now().toString(),
          text: botResponse,
          sender: 'bot',
          options: hasOptions ? MEAL_OPTIONS : undefined,
        };

        setMessages(prev => [...prev, botMessage]);
      } catch (err) {
        setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
      } finally {
        setIsChatLoading(false);
      }
      return;
    }

    if (questionCount === 3) {
      const selectedMealType = messageText.toLowerCase();
      const todayDate = new Date().toISOString().split('T')[0];

      setShowRecipeModal(true);

      try {
        let recipeToGenerate = finalRecipeName;
        if (!recipeToGenerate) {
          recipeToGenerate = await generateRecipeNameFromConversation(updatedHistory);
          setFinalRecipeName(recipeToGenerate);
        }

        await generateRecipe(recipeToGenerate, selectedMealType, todayDate);

        const summaryMessage = await getRecipeSummary(recipeToGenerate, messageText);

        setShowRecipeModal(false);

        const botMessage: Message = {
          id: Date.now().toString(),
          text: summaryMessage,
          sender: 'bot',
          showViewRecipe: true,
        };

        setMessages(prev => [...prev, botMessage]);

        setTimeout(() => {
          setQuestionCount(0);
          setConversationHistory([]);
          setFinalRecipeName('');
        }, 500);

      } catch (err) {
        setShowRecipeModal(false);

        const errorMessage = err instanceof Error ? err.message : 'Something went wrong';
        setMessages(prev => [
          ...prev,
          {
            id: Date.now().toString(),
            text: errorMessage,
            sender: 'bot',
          },
        ]);

        setQuestionCount(0);
        setConversationHistory([]);
        setFinalRecipeName('');
      }
      return;
    }
    setConversationHistory([{ role: 'user', content: messageText }]);
    setQuestionCount(1);
    setFinalRecipeName('');

    setIsChatLoading(true);
    setMessages(prev => [
      ...prev,
      {
        id: 'chat-loading',
        text: '',
        sender: 'bot',
      },
    ]);

    try {
      const response = await getOpenAIChatResponse(messageText, [{ role: 'user', content: messageText }], 0);
      setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
      const botResponse = response.message;

      setConversationHistory([
        { role: 'user', content: messageText },
        { role: 'assistant', content: botResponse }
      ]);

      const botMessage: Message = {
        id: Date.now().toString(),
        text: botResponse,
        sender: 'bot',
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (err) {
      setMessages(prev => prev.filter(msg => msg.id !== 'chat-loading'));
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleOptionPress = (option: string) => {
    handleSend(option);
  };

  const handleBackPress = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Recipe' }],
      })
    );
  };

  const renderMealOptions = (options: string[]) => (
    <View style={styles.optionsContainer}>
      {options.map((option, index) => (
        <TouchableOpacity
          key={index}
          style={[
            styles.optionButton,
            { borderColor: Colors.red1 }
          ]}
          onPress={() => handleOptionPress(option)}
          activeOpacity={0.7}>
          <AppText style={[styles.optionText, { color: theme.text }]}>
            {option}
          </AppText>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderMessage = ({ item }: { item: Message }) => {
    if (item.id === 'loading' || item.id === 'chat-loading') {
      return (
        <View
          style={[
            styles.messageBubble,
            styles.botBubble,
            { backgroundColor: theme.homeSubBg },
          ]}>
          <TypingDots />
        </View>
      );
    }

    return (
      <View>
        <View
          style={[
            styles.messageBubble,
            item.sender === 'user'
              ? styles.userBubble
              : [styles.botBubble, { backgroundColor: theme.homeSubBg }],
            { alignSelf: item.sender === 'user' ? 'flex-end' : 'flex-start' },
          ]}>
          <AppText style={[styles.messageText, { color: theme.text }]}>
            {item.text}
          </AppText>
        </View>

        {item.options && item.sender === 'bot' && renderMealOptions(item.options)}

        {item.showViewRecipe && item.sender === 'bot' && (
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => navigation.navigate('RecipeListCreator')}
            activeOpacity={0.7}>
            <AppText style={[styles.viewButtonText, { color: theme.text }]}>
              View Recipe(s)
            </AppText>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <AppView
      style={[
        styles.container,
        { backgroundColor: theme.appBackground, paddingBottom: screenHeight * 0.12 },
      ]}>
      <View style={[styles.headerContainer, { paddingTop: insets.top }]}>

        <CommonHeaderNewsContents
          onBackPress={handleBackPress}
          menuIconPressScreen="NutritionDashboard" type="recipe" />

        <AppText style={[styles.title, { color: theme.text }]}>
          Recipe Creator
        </AppText>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        {initialLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={Colors.red1} />
            <AppText style={[styles.loaderText, { color: theme.text }]}>
              Loading your recipes...
            </AppText>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={item => item.id}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <AppText style={[styles.emptyMainText, { color: theme.text }]}>
                  Ask me any recipe and I will help you create it!
                </AppText>

                <AppText
                  style={[styles.emptySubText, { color: theme.text + '99' }]}>
                  Try typing something like "Baked salmon with lemon"
                </AppText>
              </View>
            }
            renderItem={renderMessage}
            contentContainerStyle={styles.flatListContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps='handled'
          />
        )}

        <View
          style={[
            styles.inputContainer,
            {
              backgroundColor: theme.homeSubBg,
              paddingBottom:
                Platform.OS === 'ios'
                  ? Math.max(insets.bottom, moderateScale(8))
                  : moderateScale(8),
            },
          ]}>
          <TextInput
            placeholder="AI for help with recipes"
            placeholderTextColor={theme.text + '99'}
            style={[
              styles.textInput,
              {
                color: theme.text,
              },
            ]}
            value={inputText}
            onChangeText={setInputText}
            returnKeyType="send"
            onSubmitEditing={() => handleSend()}
            multiline
            maxLength={500}
            textAlignVertical="center"
          />

          {inputText.trim().length === 0 ? (
            <>
              <View style={styles.iconWrapper}>
                <TouchableOpacity
                  onPress={toggleVoiceRecognition}
                  activeOpacity={0.7}>
                  <Animated.View
                    style={[
                      styles.micButtonInner,
                      isListening && styles.micButtonActive,
                      { transform: [{ scale: isListening ? pulseAnim : 1 }] },
                    ]}>
                    <Sparkle width={moderateScale(20)} height={moderateScale(20)} />
                  </Animated.View>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <TouchableOpacity
              onPress={() => handleSend()}
              style={styles.sendButton}
              activeOpacity={0.7}>
              <AppText style={styles.sendButtonText}>Send</AppText>
            </TouchableOpacity>
          )}

          {isListening && (
            <View style={styles.listeningIndicator}>
              <AppText style={styles.listeningText}>Listening...</AppText>
            </View>
          )}
        </View>
      </KeyboardAvoidingView>

      <Modal
        visible={showRecipeModal}
        transparent
        animationType="fade"
        onRequestClose={() => { }}>
        <View style={styles.modalOverlay}>
          <View style={[styles.recipeModalContent, { backgroundColor: theme.appBackground2 }]}>
            <FastImage
              source={gifs.Loading}
              style={styles.loadingGif}
              resizeMode={FastImage.resizeMode.contain}
            />
            <View style={styles.recipeTextBox}>
              <AppText style={[styles.recipeModalText, { color: theme.text }]}>
                Creating your recipe..{'\n'}This may take a minute
              </AppText>
            </View>
          </View>
        </View>
      </Modal>
    </AppView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  headerContainer: {},
  title: {
    fontFamily: Fonts.DrukWideBold,
    fontSize: moderateScale(18),
    textAlign: 'center',
    marginVertical: verticalScale(10),
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loaderText: {
    marginTop: moderateScale(16),
    fontSize: moderateScale(14),
    fontFamily: Fonts.SyneMedium,
  },
  emptyContainer: {
    paddingTop: verticalScale(40),
    alignItems: 'center',
  },
  emptyMainText: {
    fontSize: moderateScale(14),
    textAlign: 'center',
  },
  emptySubText: {
    marginTop: verticalScale(10),
    fontSize: moderateScale(12),
    textAlign: 'center',
  },
  flatListContent: {
    paddingHorizontal: moderateScale(16),
    paddingTop: verticalScale(10),
    paddingBottom: moderateScale(50),
    flexGrow: 1,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: moderateScale(14),
    borderRadius: moderateScale(15),
    marginVertical: verticalScale(6),
  },
  botBubble: {
    borderRadius: moderateScale(15),
    borderBottomLeftRadius: 0,
  },
  userBubble: {
    backgroundColor: Colors.red1,
    borderRadius: moderateScale(15),
    borderBottomRightRadius: 0,
  },
  messageText: {
    fontFamily: Fonts.SyneMedium,
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: verticalScale(8),
    marginBottom: verticalScale(8),
    gap: moderateScale(8),
  },
  optionButton: {
    borderWidth: 2,
    borderRadius: moderateScale(20),
    paddingVertical: verticalScale(8),
    paddingHorizontal: moderateScale(16),
  },
  optionText: {
    fontFamily: Fonts.SyneMedium,
    fontSize: moderateScale(13),
  },
  viewButton: {
    borderWidth: 2,
    borderColor: Colors.red1,
    paddingVertical: verticalScale(10),
    borderRadius: moderateScale(15),
    alignSelf: 'flex-start',
    paddingHorizontal: moderateScale(30),
    marginTop: verticalScale(10),
    marginBottom: verticalScale(10),
  },
  viewButtonText: {
    fontFamily: Fonts.OutfitBold,
    fontSize: moderateScale(16),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: moderateScale(15),
    marginHorizontal: moderateScale(16),
    paddingHorizontal: moderateScale(16),
    minHeight: moderateScale(50),
    maxHeight: moderateScale(120),
    paddingTop: moderateScale(8),
    marginBottom: moderateScale(8),
  },
  textInput: {
    flex: 1,
    fontFamily: Fonts.SyneRegular,
    fontSize: moderateScale(14),
    minHeight: moderateScale(40),
    maxHeight: moderateScale(100),
    paddingVertical: moderateScale(8),
  },
  iconWrapper: {
    padding: moderateScale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButton: {
    backgroundColor: Colors.red1,
    paddingHorizontal: moderateScale(16),
    paddingVertical: moderateScale(10),
    borderRadius: moderateScale(12),
    marginLeft: moderateScale(10),
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: moderateScale(60),
  },
  sendButtonText: {
    color: Colors.white,
    fontFamily: Fonts.SyneBold,
    fontSize: moderateScale(14),
  },
  micButton: {
    padding: moderateScale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  micButtonInner: {
    padding: moderateScale(6),
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
  },
  micButtonActive: {
    backgroundColor: Colors.red1 + '30',
  },
  listeningIndicator: {
    position: 'absolute',
    top: -moderateScale(25),
    left: moderateScale(16),
    backgroundColor: Colors.red1,
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(4),
    borderRadius: moderateScale(12),
  },
  listeningText: {
    color: Colors.white,
    fontFamily: Fonts.SyneMedium,
    fontSize: moderateScale(12),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeModalContent: {
    width: '80%',
    borderRadius: moderateScale(16),
    padding: moderateScale(24),
    alignItems: 'center',
  },
  recipeTextBox: {
    width: '100%',
    paddingVertical: moderateScale(16),
    paddingHorizontal: moderateScale(20),
    borderRadius: moderateScale(12),
    alignItems: 'center',
  },
  recipeModalText: {
    fontFamily: Fonts.OutfitMedium,
    fontSize: moderateScale(17),
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
  loadingGif: {
    width: moderateScale(60),
    height: moderateScale(60),
    justifyContent: 'center',
  },
});
